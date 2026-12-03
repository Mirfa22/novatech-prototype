import { createFileRoute } from "@tanstack/react-router";
import { Lock, LockOpen } from "lucide-react";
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
  Stat,
} from "@/components/kit";
import { ViewGate } from "@/components/view-gate";
import { formatRm } from "@/lib/format";
import { pageMeta } from "@/lib/page-meta";
import { CHANGE_ID, PROJECT_ID, contractValue, scheduleWeeks } from "@/store/ipms-model";
import { useIpms } from "@/store/ipms-store";
import { can } from "@/store/roles";

export const Route = createFileRoute("/change-request")({
  head: () => ({
    meta: pageMeta(
      "Change Request Evaluation",
      "Evaluate change request CR-004: scope change, cost and timeline impact, locked until the client approves payment.",
    ),
  }),
  component: ChangeRoute,
});

function ChangeRoute(): ReactElement {
  return (
    <ViewGate view="change">
      <ChangePage />
    </ViewGate>
  );
}

function ChangePage(): ReactElement {
  const { state, dispatch } = useIpms();
  const { change } = state;
  const [description, setDescription] = useState(change.description);
  const [costImpact, setCostImpact] = useState(String(change.costImpact));
  const [weeksImpact, setWeeksImpact] = useState(String(change.weeksImpact));
  const [error, setError] = useState<string>();

  const canEdit = can(state.role, "editChange") && !change.unlocked;
  const canApprove = can(state.role, "approveChange");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    const cost = Number(costImpact);
    const weeks = Number(weeksImpact);
    if (
      description.trim() === "" ||
      Number.isNaN(cost) ||
      Number.isNaN(weeks) ||
      cost < 0 ||
      weeks < 0
    ) {
      setError("Describe the change and enter a cost and timeline impact of 0 or more.");
      return;
    }
    setError(undefined);
    dispatch({
      type: "changeEdited",
      description: description.trim(),
      costImpact: cost,
      weeksImpact: weeks,
    });
    toast.success(`Change request #${CHANGE_ID} updated`);
  }

  function approve(): void {
    dispatch({ type: "changeApproved" });
    toast.success("Change approved — development task unlocked");
  }

  return (
    <>
      <PageHeader
        eyebrow="Change Control"
        title="Change Request Evaluation"
        code={CHANGE_ID}
        description={`Scope change raised against project #${PROJECT_ID}. Work stays locked until the client approves the extra cost.`}
        aside={
          <span data-testid="governance-status">
            {change.unlocked ? (
              <Badge tone="success">
                <LockOpen className="size-3.5" aria-hidden="true" />
                UNLOCKED — Client Approved
              </Badge>
            ) : (
              <Badge tone="danger">
                <Lock className="size-3.5" aria-hidden="true" />
                LOCKED — Awaiting Client Payment
              </Badge>
            )}
          </span>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel title="Evaluation" description="Prepared by the Project Manager.">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Field label="Scope change" htmlFor="scope-change">
              <textarea
                id="scope-change"
                rows={4}
                className={INPUT_CLASS}
                value={description}
                disabled={!canEdit}
                onChange={(event) => {
                  setDescription(event.target.value);
                }}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Cost impact (RM)" htmlFor="cost-impact">
                <input
                  id="cost-impact"
                  type="number"
                  min={0}
                  step={100}
                  className={INPUT_CLASS}
                  value={costImpact}
                  disabled={!canEdit}
                  onChange={(event) => {
                    setCostImpact(event.target.value);
                  }}
                />
              </Field>
              <Field label="Timeline impact (weeks)" htmlFor="weeks-impact">
                <input
                  id="weeks-impact"
                  type="number"
                  min={0}
                  step={1}
                  className={INPUT_CLASS}
                  value={weeksImpact}
                  disabled={!canEdit}
                  onChange={(event) => {
                    setWeeksImpact(event.target.value);
                  }}
                />
              </Field>
            </div>
            {error !== undefined && <p className="text-sm font-medium text-destructive">{error}</p>}
            {change.unlocked && (
              <ReadOnlyNote>
                The client has approved this change, so its terms are fixed.
              </ReadOnlyNote>
            )}
            {!change.unlocked && !can(state.role, "editChange") && (
              <ReadOnlyNote>Only the Project Manager can edit the evaluation.</ReadOnlyNote>
            )}
            <Button type="submit" disabled={!canEdit}>
              Save evaluation
            </Button>
          </form>
        </Panel>

        <div className="space-y-6">
          <Panel title="Impact summary">
            <div className="grid gap-3">
              <Stat label="Cost impact" value={`+${formatRm(change.costImpact)}`} />
              <Stat label="Timeline impact" value={`+${change.weeksImpact} Weeks`} />
              <Stat
                label="Contract value"
                value={formatRm(contractValue(state))}
                note={
                  change.unlocked ? "Includes this change" : "Excludes this change until approved"
                }
              />
              <Stat label="Schedule" value={`${scheduleWeeks(state)} weeks`} />
            </div>
          </Panel>
          <Panel title="Client approval">
            <div className="space-y-3">
              <div
                className={
                  change.unlocked
                    ? "rounded-md border border-success/25 bg-success-soft p-3 text-sm text-foreground"
                    : "rounded-md border border-border bg-muted p-3 text-sm text-muted-foreground"
                }
              >
                <p className="font-semibold text-foreground">
                  Dev task: Stock availability checker
                </p>
                <p className="mt-0.5">
                  {change.unlocked
                    ? "Unlocked. The team can start development."
                    : "Locked. Development cannot start until the client approves and pays."}
                </p>
              </div>
              <Button
                variant="success"
                className="w-full"
                disabled={!canApprove || change.unlocked}
                onClick={approve}
              >
                Approve &amp; Unlock Dev Task
              </Button>
              {!canApprove && <ReadOnlyNote>Only the Client can approve this change.</ReadOnlyNote>}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
