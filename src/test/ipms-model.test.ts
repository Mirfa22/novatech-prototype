import { describe, expect, it } from "vitest";

import {
  INITIAL_STATE,
  activeProjects,
  contractValue,
  depositAmount,
  ipmsReducer,
  overallProgress,
  quotedCost,
  remainingMs,
  scheduleWeeks,
  serviceCharge,
  statementTotal,
  supplierPayouts,
  usageSubtotal,
} from "@/store/ipms-model";
import type { IpmsAction, IpmsState } from "@/store/ipms-model";
import { PROFILES, can, canOpen } from "@/store/roles";

function run(actions: ReadonlyArray<IpmsAction>): IpmsState {
  let state = INITIAL_STATE;
  for (const action of actions) {
    state = ipmsReducer(state, action);
  }
  return state;
}

const SUBMITTED: IpmsAction = {
  type: "requestSubmitted",
  now: 1000,
  request: {
    solutionType: "Mobile Application",
    targetDate: "2027-06-30",
    budget: 240_000,
    objectives: "Launch a member app",
    features: "Login\nRewards",
  },
};

describe("project request and proposal", () => {
  it("carries the submitted budget into the proposal with a 30% deposit", () => {
    const state = run([SUBMITTED]);

    expect(state.request.submitted).toBe(true);
    expect(quotedCost(state)).toBe(240_000);
    expect(depositAmount(state)).toBe(72_000);
  });

  it("adds one active project when the deposit is approved", () => {
    expect(activeProjects(INITIAL_STATE)).toBe(12);
    expect(activeProjects(run([{ type: "depositApproved" }]))).toBe(13);
  });

  it("does not activate a project that was declined", () => {
    const state = run([
      { type: "proposalClosed", reason: "declined" },
      { type: "depositApproved" },
    ]);

    expect(state.proposalStatus).toBe("declined");
    expect(activeProjects(state)).toBe(12);
  });

  it("gives the client 48 hours before auto-cancellation", () => {
    expect(remainingMs(0, 0)).toBe(48 * 60 * 60 * 1000);
    expect(remainingMs(0, 49 * 60 * 60 * 1000)).toBe(0);
  });
});

describe("change request", () => {
  it("stays locked and off the contract until the client approves", () => {
    expect(INITIAL_STATE.change.unlocked).toBe(false);
    expect(contractValue(INITIAL_STATE)).toBe(185_000);
    expect(scheduleWeeks(INITIAL_STATE)).toBe(16);

    const approved = run([{ type: "changeApproved" }]);

    expect(approved.change.unlocked).toBe(true);
    expect(contractValue(approved)).toBe(191_500);
    expect(scheduleWeeks(approved)).toBe(18);
  });
});

describe("milestones", () => {
  it("moves overall progress from 68% to 85% when milestone 2 completes", () => {
    expect(overallProgress(INITIAL_STATE)).toBe(68);
    expect(overallProgress(run([{ type: "milestoneTwoSet", complete: true }]))).toBe(85);
  });
});

describe("supplier statement", () => {
  it("adds a 5% service charge to the usage subtotal", () => {
    const state = run([
      { type: "usageEdited", key: "servers", quantity: 10 },
      { type: "usageEdited", key: "databases", quantity: 0 },
      { type: "usageEdited", key: "storage", quantity: 0 },
    ]);

    expect(usageSubtotal(state)).toBe(4800);
    expect(serviceCharge(state)).toBe(240);
    expect(statementTotal(state)).toBe(5040);
  });

  it("adds the approved payout to monthly supplier payouts", () => {
    const before = supplierPayouts(INITIAL_STATE);
    const state = run([{ type: "payoutApproved" }]);

    expect(supplierPayouts(state)).toBe(before + statementTotal(INITIAL_STATE));
  });
});

describe("role access", () => {
  it("limits each role to its own screens", () => {
    expect(PROFILES.supplier.views).toEqual(["supplier"]);
    expect(canOpen("client", "executive")).toBe(false);
    expect(canOpen("management", "executive")).toBe(true);
    expect(canOpen("admin", "supplier")).toBe(true);
  });

  it("reserves approvals for the responsible role", () => {
    expect(can("client", "decideProposal")).toBe(true);
    expect(can("pm", "decideProposal")).toBe(false);
    expect(can("client", "approveChange")).toBe(true);
    expect(can("finance", "approvePayout")).toBe(true);
    expect(can("supplier", "approvePayout")).toBe(false);
  });
});
