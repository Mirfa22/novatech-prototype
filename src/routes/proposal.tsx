import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { useEffect } from "react";
import type { ReactElement } from "react";
import { toast } from "sonner";

import { Badge, Button, PageHeader, Panel, ReadOnlyNote, RefCode, Stat } from "@/components/kit";
import type { Tone } from "@/components/kit";
import { ViewGate } from "@/components/view-gate";
import { formatCountdown, formatDate, formatRm } from "@/lib/format";
import { pageMeta } from "@/lib/page-meta";
import {
  PROJECT_ID,
  PROPOSAL_ID,
  REQUEST_ID,
  depositAmount,
  featureList,
  quotedCost,
  remainingMs,
  scheduleWeeks,
} from "@/store/ipms-model";
import type { ProposalStatus } from "@/store/ipms-model";
import { useIpms, useNow } from "@/store/ipms-store";
import { can } from "@/store/roles";

export const Route = createFileRoute("/proposal")({
  head: () => ({
    meta: pageMeta(
      "Proposal Review & Deposit Approval",
      "Review proposal PR-041: quoted cost, 30% deposit, schedule and deliverables, with a 48-hour approval window.",
    ),
  }),
  component: ProposalRoute,
});

function ProposalRoute(): ReactElement {
  return (
    <ViewGate view="proposal">
      <ProposalPage />
    </ViewGate>
  );
}

const STATUS_LABEL: Record<ProposalStatus, string> = {
  pending: "Awaiting client approval",
  approved: "Approved — deposit paid",
  declined: "Declined by client",
  expired: "Auto-cancelled",
};

const STATUS_TONE: Record<ProposalStatus, Tone> = {
  pending: "warning",
  approved: "success",
  declined: "danger",
  expired: "danger",
};

function Countdown(): ReactElement {
  const { state, dispatch } = useIpms();
  const now = useNow();
  const { proposalIssuedAt, proposalStatus } = state;
  const remaining =
    now === undefined || proposalIssuedAt === undefined
      ? undefined
      : remainingMs(proposalIssuedAt, now);

  useEffect(() => {
    if (remaining === 0 && proposalStatus === "pending") {
      dispatch({ type: "proposalClosed", reason: "expired" });
    }
  }, [remaining, proposalStatus, dispatch]);

  return (
    <div className="rounded-lg border border-warning/25 bg-warning-soft p-4">
      <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-warning uppercase">
        <Clock className="size-4" aria-hidden="true" />
        Auto-cancellation in
      </p>
      <p
        role="timer"
        aria-label="Time left to approve"
        className="mt-2 font-mono text-4xl font-semibold tracking-tight text-foreground tabular-nums"
      >
        {remaining === undefined ? "48:00:00" : formatCountdown(remaining)}
      </p>
      <p className="mt-1 text-xs text-warning">
        The proposal is cancelled automatically if the deposit is not approved within 48 hours.
      </p>
    </div>
  );
}

function ProposalPage(): ReactElement {
  const { state, dispatch } = useIpms();
  const { request, proposalStatus } = state;
  const allowed = can(state.role, "decideProposal");
  const deposit = depositAmount(state);

  function approve(): void {
    dispatch({ type: "depositApproved" });
    toast.success(`Deposit of ${formatRm(deposit)} paid`, {
      description: `Project reference #${PROJECT_ID} has been generated.`,
    });
  }

  function decline(): void {
    dispatch({ type: "proposalClosed", reason: "declined" });
    toast.error(`Proposal #${PROPOSAL_ID} declined and cancelled`);
  }

  return (
    <>
      <PageHeader
        eyebrow="Proposal Review"
        title="Proposal & Deposit Approval"
        code={PROPOSAL_ID}
        description={`Prepared for Apex Retail Sdn Bhd in response to inquiry #${REQUEST_ID}.`}
        aside={<Badge tone={STATUS_TONE[proposalStatus]}>{STATUS_LABEL[proposalStatus]}</Badge>}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Panel
            title={request.solutionType}
            description={
              request.submitted
                ? `Scope and budget from submitted inquiry #${REQUEST_ID}.`
                : "Based on the preliminary brief; updates when the client submits the request."
            }
          >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Stat label="Quoted cost" value={formatRm(quotedCost(state))} />
              <Stat label="Initial deposit (30%)" value={formatRm(deposit)} />
              <Stat label="Schedule" value={`${scheduleWeeks(state)} weeks`} />
              <Stat label="Target completion" value={formatDate(request.targetDate)} />
            </div>
            <h3 className="mt-6 text-sm font-semibold text-foreground">Business objectives</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {request.objectives}
            </p>
            <h3 className="mt-6 text-sm font-semibold text-foreground">Deliverables</h3>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {featureList(state).map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                >
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  {feature}
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <Panel title="Decision">
          <div className="space-y-4">
            {proposalStatus === "pending" && (
              <>
                <Countdown />
                <Button variant="success" className="w-full" disabled={!allowed} onClick={approve}>
                  Approve &amp; Pay 30% Deposit
                </Button>
                <Button variant="danger" className="w-full" disabled={!allowed} onClick={decline}>
                  Decline / Auto-Cancel
                </Button>
                {!allowed && (
                  <ReadOnlyNote>Only the Client can approve or decline this proposal.</ReadOnlyNote>
                )}
              </>
            )}
            {proposalStatus === "approved" && (
              <div className="rounded-lg border border-success/25 bg-success-soft p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-success">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Deposit received
                </p>
                <p className="mt-3 text-xs font-medium tracking-wide text-success uppercase">
                  Project reference
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold text-foreground">
                  #{PROJECT_ID}
                </p>
                <p className="mt-2 text-sm text-foreground">
                  {formatRm(deposit)} paid. The project is now active and counted on the Executive
                  Dashboard.
                </p>
              </div>
            )}
            {(proposalStatus === "declined" || proposalStatus === "expired") && (
              <div className="rounded-lg border border-destructive/25 bg-destructive-soft p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-destructive">
                  <XCircle className="size-4" aria-hidden="true" />
                  {proposalStatus === "declined" ? "Proposal declined" : "Proposal auto-cancelled"}
                </p>
                <p className="mt-2 text-sm text-foreground">
                  No deposit was taken. The client can submit the request again to receive a new
                  proposal.
                </p>
              </div>
            )}
            <dl className="space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
              <div className="flex justify-between gap-3">
                <dt>Inquiry</dt>
                <dd>
                  <RefCode>{REQUEST_ID}</RefCode>
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Balance after deposit</dt>
                <dd className="font-mono font-medium text-foreground">
                  {formatRm(quotedCost(state) - deposit)}
                </dd>
              </div>
            </dl>
          </div>
        </Panel>
      </div>
    </>
  );
}
