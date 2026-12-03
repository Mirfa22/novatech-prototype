import { Link, createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { z } from "zod";

import { Badge, Button, PageHeader, Panel, ProgressBar, ReadOnlyNote } from "@/components/kit";
import { ViewGate } from "@/components/view-gate";
import { pageMeta } from "@/lib/page-meta";
import { cn } from "@/lib/utils";
import { PROJECT_ID, STAFF, assignedStaff } from "@/store/ipms-model";
import type { Discipline } from "@/store/ipms-model";
import { useIpms } from "@/store/ipms-store";
import { can } from "@/store/roles";

export const Route = createFileRoute("/resources")({
  validateSearch: (search) => {
    const parsed = z.string().safeParse(search["discipline"]);
    return { discipline: parsed.success ? parsed.data : "all" };
  },
  head: () => ({
    meta: pageMeta(
      "Skill-Based Resource Allocation",
      "PM dashboard: filter technical staff by skill area, check availability and assign the team for NT-PRJ-089.",
    ),
  }),
  component: ResourcesRoute,
});

function ResourcesRoute(): ReactElement {
  return (
    <ViewGate view="resources">
      <ResourcesPage />
    </ViewGate>
  );
}

interface FilterOption {
  value: string;
  label: string;
  discipline: Discipline | undefined;
}

const FILTERS: ReadonlyArray<FilterOption> = [
  { value: "all", label: "All staff", discipline: undefined },
  { value: "backend", label: "Backend", discipline: "Backend" },
  { value: "uiux", label: "UI/UX", discipline: "UI/UX" },
  { value: "qa", label: "QA", discipline: "QA" },
];

function ResourcesPage(): ReactElement {
  const { state, dispatch } = useIpms();
  const { discipline } = Route.useSearch();
  const activeFilter = FILTERS.find((filter) => filter.value === discipline) ?? FILTERS[0];
  const activeDiscipline = activeFilter?.discipline;
  const visible = STAFF.filter(
    (member) => activeDiscipline === undefined || member.discipline === activeDiscipline,
  );
  const roster = assignedStaff(state);
  const allowed = can(state.role, "assignStaff");

  return (
    <>
      <PageHeader
        eyebrow="PM Dashboard"
        title="Skill-Based Resource Allocation"
        code={PROJECT_ID}
        description="Match technical staff to the project by skill area and current availability."
        aside={<Badge tone="info">{roster.length} assigned</Badge>}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel
          title="Technical staff"
          description="Filter by discipline, then assign or release."
          aside={
            <div
              className="flex flex-wrap gap-1 rounded-lg bg-muted p-1"
              role="group"
              aria-label="Filter by discipline"
            >
              {FILTERS.map((filter) => {
                const active = filter.value === activeFilter?.value;
                return (
                  <Link
                    key={filter.value}
                    to="/resources"
                    search={{ discipline: filter.value }}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {filter.label}
                  </Link>
                );
              })}
            </div>
          }
        >
          <div className="-mx-5 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-5 py-2 font-medium">
                    Staff
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Skills
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Availability
                  </th>
                  <th scope="col" className="px-5 py-2 text-right font-medium">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((member) => {
                  const assigned = state.assignedStaffIds.includes(member.id);
                  return (
                    <tr key={member.id} className="border-b border-border last:border-0">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-foreground">{member.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {member.title} · {member.discipline}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          {member.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded bg-primary-soft px-1.5 py-0.5 text-xs font-medium text-accent-foreground"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex w-32 items-center gap-2">
                          <ProgressBar
                            value={member.availability}
                            label={`${member.name} availability`}
                          />
                          <span className="font-mono text-xs font-medium text-foreground">
                            {member.availability}%
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Button
                          variant={assigned ? "success" : "outline"}
                          className="min-w-24 px-3 py-1.5"
                          disabled={!allowed}
                          aria-pressed={assigned}
                          aria-label={`${assigned ? "Unassign" : "Assign"} ${member.name}`}
                          onClick={() => {
                            dispatch({ type: "staffToggled", staffId: member.id });
                          }}
                        >
                          {assigned ? "Assigned ✓" : "Assign"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!allowed && (
            <div className="mt-4">
              <ReadOnlyNote>Only the Project Manager can change assignments.</ReadOnlyNote>
            </div>
          )}
        </Panel>

        <Panel title="Assigned team roster" description={`Project #${PROJECT_ID}`}>
          {roster.length === 0 ? (
            <p className="text-sm text-muted-foreground">No one is assigned yet.</p>
          ) : (
            <ul aria-label="Assigned team roster" className="space-y-2">
              {roster.map((member) => (
                <li
                  key={member.id}
                  className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{member.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{member.title}</p>
                  </div>
                  <Badge tone="neutral">{member.discipline}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
