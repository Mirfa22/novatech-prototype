import { Link, createFileRoute } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import type { SubmitEvent, ReactElement } from "react";
import { toast } from "sonner";

import {
  Badge,
  Button,
  Field,
  INPUT_CLASS,
  PageHeader,
  Panel,
  ReadOnlyNote,
  RefCode,
} from "@/components/kit";
import { ViewGate } from "@/components/view-gate";
import { formatDate, formatRm } from "@/lib/format";
import { pageMeta } from "@/lib/page-meta";
import { PROPOSAL_ID, REQUEST_ID, SOLUTION_TYPES } from "@/store/ipms-model";
import { useIpms } from "@/store/ipms-store";
import { can } from "@/store/roles";

export const Route = createFileRoute("/request")({
  head: () => ({
    meta: pageMeta(
      "Submit Project Request",
      "Client portal: describe the solution, budget, objectives and required features for a new NovaTech project.",
    ),
  }),
  component: RequestRoute,
});

function RequestRoute(): ReactElement {
  return (
    <ViewGate view="request">
      <RequestPage />
    </ViewGate>
  );
}

interface FormErrors {
  targetDate?: string;
  budget?: string;
  objectives?: string;
  features?: string;
}

function RequestPage(): ReactElement {
  const { state, dispatch } = useIpms();
  const { request } = state;
  const [solutionType, setSolutionType] = useState(request.solutionType);
  const [targetDate, setTargetDate] = useState(request.targetDate);
  const [budget, setBudget] = useState(String(request.budget));
  const [objectives, setObjectives] = useState(request.objectives);
  const [features, setFeatures] = useState(request.features);
  const [errors, setErrors] = useState<FormErrors>({});

  const allowed = can(state.role, "submitRequest");
  const converted = state.proposalStatus === "approved";
  const locked = !allowed || converted;

  function validate(): FormErrors {
    const found: FormErrors = {};
    const amount = Number(budget);
    if (targetDate === "") {
      found.targetDate = "Choose a target completion date.";
    }
    if (budget.trim() === "" || Number.isNaN(amount) || amount <= 0) {
      found.budget = "Enter a budget above RM 0.";
    }
    if (objectives.trim() === "") {
      found.objectives = "Describe what the business wants to achieve.";
    }
    if (features.trim() === "") {
      found.features = "List at least one required feature.";
    }
    return found;
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      return;
    }
    dispatch({
      type: "requestSubmitted",
      now: Date.now(),
      request: {
        solutionType,
        targetDate,
        budget: Number(budget),
        objectives: objectives.trim(),
        features: features.trim(),
      },
    });
    toast.success(`Inquiry #${REQUEST_ID} submitted`, {
      description: `Proposal #${PROPOSAL_ID} now reflects your scope and budget.`,
    });
  }

  return (
    <>
      <PageHeader
        eyebrow="Client Portal"
        title="Submit Project Request"
        code={REQUEST_ID}
        description="Tell NovaTech what you need. Your scope and budget feed straight into the proposal for review."
        aside={
          request.submitted ? (
            <Badge tone="success">Submitted</Badge>
          ) : (
            <Badge tone="neutral">Draft</Badge>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel title="Project details" description="All fields are required.">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Solution Type" htmlFor="solution-type">
                <select
                  id="solution-type"
                  className={INPUT_CLASS}
                  value={solutionType}
                  disabled={locked}
                  onChange={(event) => {
                    setSolutionType(event.target.value);
                  }}
                >
                  {SOLUTION_TYPES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Target Completion Date" htmlFor="target-date" error={errors.targetDate}>
                <input
                  id="target-date"
                  type="date"
                  className={INPUT_CLASS}
                  value={targetDate}
                  disabled={locked}
                  onChange={(event) => {
                    setTargetDate(event.target.value);
                  }}
                />
              </Field>
            </div>
            <Field label="Estimated Budget (RM)" htmlFor="budget" error={errors.budget}>
              <input
                id="budget"
                type="number"
                min={0}
                step={500}
                inputMode="decimal"
                className={INPUT_CLASS}
                value={budget}
                disabled={locked}
                onChange={(event) => {
                  setBudget(event.target.value);
                }}
              />
            </Field>
            <Field label="Business Objectives" htmlFor="objectives" error={errors.objectives}>
              <textarea
                id="objectives"
                rows={3}
                className={INPUT_CLASS}
                value={objectives}
                disabled={locked}
                onChange={(event) => {
                  setObjectives(event.target.value);
                }}
              />
            </Field>
            <Field
              label="Required Features"
              htmlFor="features"
              hint="One feature per line."
              error={errors.features}
            >
              <textarea
                id="features"
                rows={6}
                className={INPUT_CLASS}
                value={features}
                disabled={locked}
                onChange={(event) => {
                  setFeatures(event.target.value);
                }}
              />
            </Field>
            {!allowed && <ReadOnlyNote>Only the Client can submit a project request.</ReadOnlyNote>}
            {allowed && converted && (
              <ReadOnlyNote>
                This request is now an active project, so it can no longer be changed here.
              </ReadOnlyNote>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={locked}>
                {request.submitted ? "Resubmit Project Request" : "Submit Project Request"}
              </Button>
            </div>
          </form>
        </Panel>

        <div className="space-y-6">
          <Panel title="Inquiry status">
            {request.submitted ? (
              <div className="space-y-3 text-sm">
                <p className="flex items-center gap-2 font-semibold text-success">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Inquiry <RefCode>{REQUEST_ID}</RefCode> received
                </p>
                <dl className="space-y-2 text-muted-foreground">
                  <div className="flex justify-between gap-3">
                    <dt>Solution</dt>
                    <dd className="text-right font-medium text-foreground">
                      {request.solutionType}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Budget</dt>
                    <dd className="font-mono font-medium text-foreground">
                      {formatRm(request.budget)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Target date</dt>
                    <dd className="font-medium text-foreground">
                      {formatDate(request.targetDate)}
                    </dd>
                  </div>
                </dl>
                <Link
                  to="/proposal"
                  className="inline-flex w-full items-center justify-center rounded-md border border-input bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  Review proposal #{PROPOSAL_ID}
                </Link>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Not submitted yet. Once you submit, NovaTech issues proposal{" "}
                <RefCode>{PROPOSAL_ID}</RefCode> with your scope and budget.
              </p>
            )}
          </Panel>
          <Panel title="What happens next">
            <ol className="space-y-3 text-sm text-muted-foreground">
              <li>
                <span className="font-semibold text-foreground">1. Proposal.</span> You receive the
                quoted cost, schedule and deliverables.
              </li>
              <li>
                <span className="font-semibold text-foreground">2. Deposit.</span> Approve and pay
                the 30% deposit within 48 hours to start.
              </li>
              <li>
                <span className="font-semibold text-foreground">3. Kick-off.</span> A project
                reference is issued and the team is assigned.
              </li>
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
