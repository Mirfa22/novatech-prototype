import { createFileRoute } from "@tanstack/react-router";
import { Check, Circle, CircleDot } from "lucide-react";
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
  ProgressBar,
  ReadOnlyNote,
} from "@/components/kit";
import type { Tone } from "@/components/kit";
import { ViewGate } from "@/components/view-gate";
import { formatDate } from "@/lib/format";
import { pageMeta } from "@/lib/page-meta";
import { PROJECT_ID, overallProgress } from "@/store/ipms-model";
import { useIpms } from "@/store/ipms-store";
import { PROFILES, can } from "@/store/roles";

export const Route = createFileRoute("/meetings")({
  head: () => ({
    meta: pageMeta(
      "Client Meeting Log & Milestone Tracker",
      "Log client meetings and track milestone progress for project NT-PRJ-089.",
    ),
  }),
  component: MeetingsRoute,
});

function MeetingsRoute(): ReactElement {
  return (
    <ViewGate view="meetings">
      <MeetingsPage />
    </ViewGate>
  );
}

type MilestoneStatus = "complete" | "current" | "upcoming";

interface Milestone {
  number: number;
  name: string;
  status: MilestoneStatus;
}

const STATUS_LABEL: Record<MilestoneStatus, string> = {
  complete: "Complete",
  current: "In progress",
  upcoming: "Upcoming",
};

const STATUS_TONE: Record<MilestoneStatus, Tone> = {
  complete: "success",
  current: "info",
  upcoming: "neutral",
};

function milestones(milestoneTwoComplete: boolean): ReadonlyArray<Milestone> {
  return [
    { number: 1, name: "Requirements & Solution Design", status: "complete" },
    {
      number: 2,
      name: "Core Backend & API Development",
      status: milestoneTwoComplete ? "complete" : "current",
    },
    {
      number: 3,
      name: "Frontend Integration",
      status: milestoneTwoComplete ? "current" : "upcoming",
    },
    { number: 4, name: "UAT & Client Sign-off", status: "upcoming" },
    { number: 5, name: "Go-live & Handover", status: "upcoming" },
  ];
}

function MilestoneIcon({ status }: { status: MilestoneStatus }): ReactElement {
  if (status === "complete") {
    return (
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground">
        <Check className="size-4" aria-hidden="true" />
      </span>
    );
  }
  if (status === "current") {
    return <CircleDot className="size-7 shrink-0 text-primary" aria-hidden="true" />;
  }
  return <Circle className="size-7 shrink-0 text-input" aria-hidden="true" />;
}

function MeetingsPage(): ReactElement {
  const { state, dispatch } = useIpms();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [agenda, setAgenda] = useState("");
  const [outcomes, setOutcomes] = useState("");
  const [error, setError] = useState<string>();

  const canLog = can(state.role, "logMeeting");
  const canComplete = can(state.role, "completeMilestone");
  const progress = overallProgress(state);
  const author = state.role === undefined ? "NovaTech" : PROFILES[state.role].name;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (date === "" || time === "" || agenda.trim() === "" || outcomes.trim() === "") {
      setError("Fill in the date, time, agenda and outcomes.");
      return;
    }
    setError(undefined);
    dispatch({
      type: "meetingLogged",
      meeting: { date, time, agenda: agenda.trim(), outcomes: outcomes.trim(), loggedBy: author },
    });
    setDate("");
    setTime("");
    setAgenda("");
    setOutcomes("");
    toast.success("Meeting added to the history");
  }

  return (
    <>
      <PageHeader
        eyebrow="Project Delivery"
        title="Client Meeting Log & Milestone Tracker"
        code={PROJECT_ID}
        description="Record what was agreed with the client and keep delivery progress up to date."
        aside={<Badge tone="info">{progress}% overall</Badge>}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Panel title="Log a client meeting">
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Meeting date" htmlFor="meeting-date">
                  <input
                    id="meeting-date"
                    type="date"
                    className={INPUT_CLASS}
                    value={date}
                    disabled={!canLog}
                    onChange={(event) => {
                      setDate(event.target.value);
                    }}
                  />
                </Field>
                <Field label="Meeting time" htmlFor="meeting-time">
                  <input
                    id="meeting-time"
                    type="time"
                    className={INPUT_CLASS}
                    value={time}
                    disabled={!canLog}
                    onChange={(event) => {
                      setTime(event.target.value);
                    }}
                  />
                </Field>
              </div>
              <Field label="Agenda" htmlFor="meeting-agenda">
                <input
                  id="meeting-agenda"
                  type="text"
                  className={INPUT_CLASS}
                  value={agenda}
                  disabled={!canLog}
                  onChange={(event) => {
                    setAgenda(event.target.value);
                  }}
                />
              </Field>
              <Field label="Outcomes" htmlFor="meeting-outcomes">
                <textarea
                  id="meeting-outcomes"
                  rows={3}
                  className={INPUT_CLASS}
                  value={outcomes}
                  disabled={!canLog}
                  onChange={(event) => {
                    setOutcomes(event.target.value);
                  }}
                />
              </Field>
              {error !== undefined && (
                <p className="text-sm font-medium text-destructive">{error}</p>
              )}
              {!canLog && <ReadOnlyNote>Only the Project Manager can log meetings.</ReadOnlyNote>}
              <Button type="submit" disabled={!canLog}>
                Log meeting
              </Button>
            </form>
          </Panel>

          <Panel title="Meeting history" description={`${state.meetings.length} meetings logged`}>
            <ul aria-label="Meeting history" className="space-y-3">
              {state.meetings.map((meeting) => (
                <li key={meeting.id} className="rounded-md border border-border bg-background p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">{meeting.agenda}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {formatDate(meeting.date)} · {meeting.time}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{meeting.outcomes}</p>
                  <p className="mt-2 text-xs text-muted-foreground">Logged by {meeting.loggedBy}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <Panel
          title="Milestone tracker"
          description="Mark a milestone complete when the client signs it off."
        >
          <div className="rounded-lg border border-border bg-background p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">Overall progress</p>
              <p
                data-testid="overall-progress"
                className="font-mono text-3xl font-semibold text-foreground"
              >
                {progress}%
              </p>
            </div>
            <div className="mt-3">
              <ProgressBar value={progress} label="Overall project progress" />
            </div>
          </div>
          <ol className="mt-5 space-y-3">
            {milestones(state.milestoneTwoComplete).map((milestone) => (
              <li
                key={milestone.number}
                className="flex flex-wrap items-center gap-3 rounded-md border border-border px-3 py-3"
              >
                <MilestoneIcon status={milestone.status} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    Milestone {milestone.number}
                  </p>
                  <p className="text-sm font-semibold text-foreground">{milestone.name}</p>
                </div>
                <Badge tone={STATUS_TONE[milestone.status]}>{STATUS_LABEL[milestone.status]}</Badge>
                {milestone.number === 2 && (
                  <Button
                    variant={state.milestoneTwoComplete ? "outline" : "primary"}
                    className="px-3 py-1.5"
                    disabled={!canComplete}
                    onClick={() => {
                      dispatch({ type: "milestoneTwoSet", complete: !state.milestoneTwoComplete });
                    }}
                  >
                    {state.milestoneTwoComplete
                      ? "Reopen Milestone 2"
                      : "Mark Milestone 2 Complete"}
                  </Button>
                )}
              </li>
            ))}
          </ol>
          {!canComplete && (
            <div className="mt-4">
              <ReadOnlyNote>Only the Project Manager can update milestones.</ReadOnlyNote>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
