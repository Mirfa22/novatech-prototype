import { createFileRoute } from "@tanstack/react-router";
import { Banknote, FolderKanban, HandCoins, Star } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactElement } from "react";

import { Badge, PageHeader, Panel, ProgressBar } from "@/components/kit";
import type { Tone } from "@/components/kit";
import { ViewGate } from "@/components/view-gate";
import { formatRm } from "@/lib/format";
import { pageMeta } from "@/lib/page-meta";
import {
  AVERAGE_CLIENT_RATING,
  PROJECT_ID,
  activeProjects,
  assignedStaff,
  contractValue,
  overallProgress,
  scheduleWeeks,
  supplierPayouts,
  ytdRevenue,
} from "@/store/ipms-model";
import type { IpmsState, ProposalStatus } from "@/store/ipms-model";
import { useIpms } from "@/store/ipms-store";

export const Route = createFileRoute("/executive")({
  head: () => ({
    meta: pageMeta(
      "Management Executive KPI Dashboard",
      "Active projects, year-to-date revenue, supplier payouts, client rating and the live project portfolio.",
    ),
  }),
  component: ExecutiveRoute,
});

function ExecutiveRoute(): ReactElement {
  return (
    <ViewGate view="executive">
      <ExecutivePage />
    </ViewGate>
  );
}

interface PortfolioRow {
  id: string;
  client: string;
  solution: string;
  status: string;
  tone: Tone;
  progress: number;
  value: number;
  detail: string;
}

const PROJECT_STATUS: Record<ProposalStatus, { label: string; tone: Tone }> = {
  pending: { label: "Awaiting deposit", tone: "warning" },
  approved: { label: "Active", tone: "success" },
  declined: { label: "Cancelled", tone: "danger" },
  expired: { label: "Cancelled", tone: "danger" },
};

function portfolio(state: IpmsState): ReadonlyArray<PortfolioRow> {
  const status = PROJECT_STATUS[state.proposalStatus];
  const changeNote = state.change.unlocked ? "CR-004 approved" : "CR-004 locked";
  return [
    {
      id: PROJECT_ID,
      client: "Apex Retail Sdn Bhd",
      solution: state.request.solutionType,
      status: status.label,
      tone: status.tone,
      progress: overallProgress(state),
      value: contractValue(state),
      detail: `${assignedStaff(state).length} staff · ${scheduleWeeks(state)} weeks · ${changeNote}`,
    },
    {
      id: "NT-PRJ-087",
      client: "Sunway Clinics Group",
      solution: "Patient Appointment Portal",
      status: "Active",
      tone: "success",
      progress: 37,
      value: 265_000,
      detail: "5 staff · 20 weeks",
    },
    {
      id: "NT-PRJ-086",
      client: "Kota Logistics Bhd",
      solution: "Fleet Tracking Dashboard",
      status: "Active",
      tone: "success",
      progress: 54,
      value: 310_000,
      detail: "6 staff · 24 weeks",
    },
    {
      id: "NT-PRJ-084",
      client: "Meridian Bank",
      solution: "Mobile Banking Revamp",
      status: "Active",
      tone: "success",
      progress: 92,
      value: 640_000,
      detail: "9 staff · 32 weeks",
    },
  ];
}

function KpiCard({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string;
  value: string;
  note: string;
  icon: LucideIcon;
}): ReactElement {
  return (
    <section
      aria-label={label}
      className="rounded-xl border border-border bg-card p-5 shadow-panel"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-soft text-accent-foreground">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{note}</p>
    </section>
  );
}

function ExecutivePage(): ReactElement {
  const { state } = useIpms();
  const projectActive = state.proposalStatus === "approved";
  const payoutApproved = state.payoutApprovedAmount !== undefined;

  return (
    <>
      <PageHeader
        eyebrow="Management"
        title="Executive KPI Dashboard"
        description="Company-wide figures that update as requests, deposits, changes and payouts move through the system."
        aside={<Badge tone="info">Live</Badge>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Active Projects"
          value={String(activeProjects(state))}
          note={projectActive ? `Includes #${PROJECT_ID}` : `#${PROJECT_ID} not yet active`}
          icon={FolderKanban}
        />
        <KpiCard
          label="YTD Revenue"
          value={formatRm(ytdRevenue(state))}
          note="Deposits and approved changes included"
          icon={Banknote}
        />
        <KpiCard
          label="Monthly Supplier Payouts"
          value={formatRm(supplierPayouts(state))}
          note={payoutApproved ? "Includes CloudHost MY" : "CloudHost MY awaiting verification"}
          icon={HandCoins}
        />
        <KpiCard
          label="Avg Client Rating"
          value={`${AVERAGE_CLIENT_RATING.toFixed(1)} / 5.0`}
          note="From closed-project surveys"
          icon={Star}
        />
      </div>

      <Panel
        className="mt-6"
        title="Project portfolio"
        description="Selected projects. The first row follows the live project in this workspace."
      >
        <div className="-mx-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs tracking-wide text-muted-foreground uppercase">
                <th scope="col" className="px-5 py-2 font-medium">
                  Project
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Client
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Status
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Progress
                </th>
                <th scope="col" className="px-5 py-2 text-right font-medium">
                  Contract value
                </th>
              </tr>
            </thead>
            <tbody>
              {portfolio(state).map((row) => (
                <tr key={row.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3">
                    <p className="font-mono text-xs font-medium text-primary">#{row.id}</p>
                    <p className="font-semibold text-foreground">{row.solution}</p>
                    <p className="text-xs text-muted-foreground">{row.detail}</p>
                  </td>
                  <td className="px-3 py-3 text-foreground">{row.client}</td>
                  <td className="px-3 py-3">
                    <Badge tone={row.tone}>{row.status}</Badge>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex w-36 items-center gap-2">
                      <ProgressBar value={row.progress} label={`${row.id} progress`} />
                      <span className="font-mono text-xs font-medium text-foreground">
                        {row.progress}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right font-mono font-medium text-foreground">
                    {formatRm(row.value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
