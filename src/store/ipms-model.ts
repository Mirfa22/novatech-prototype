export type RoleId = "client" | "pm" | "team" | "supplier" | "finance" | "admin" | "management";

export type ProposalStatus = "pending" | "approved" | "declined" | "expired";

export type Discipline = "Backend" | "UI/UX" | "QA";

export type UsageKey = "servers" | "databases" | "storage";

export interface ProjectRequest {
  submitted: boolean;
  solutionType: string;
  targetDate: string;
  budget: number;
  objectives: string;
  features: string;
}

export interface StaffMember {
  id: string;
  name: string;
  title: string;
  discipline: Discipline;
  skills: ReadonlyArray<string>;
  availability: number;
}

export interface ChangeRequest {
  description: string;
  costImpact: number;
  weeksImpact: number;
  unlocked: boolean;
}

export interface Meeting {
  id: string;
  date: string;
  time: string;
  agenda: string;
  outcomes: string;
  loggedBy: string;
}

export interface UsageLine {
  key: UsageKey;
  label: string;
  unit: string;
  rate: number;
}

export type Usage = Record<UsageKey, number>;

export interface IpmsState {
  role: RoleId | undefined;
  request: ProjectRequest;
  proposalStatus: ProposalStatus;
  proposalIssuedAt: number | undefined;
  assignedStaffIds: ReadonlyArray<string>;
  change: ChangeRequest;
  meetings: ReadonlyArray<Meeting>;
  milestoneTwoComplete: boolean;
  usage: Usage;
  payoutApprovedAmount: number | undefined;
}

export type IpmsAction =
  | { type: "signedIn"; role: RoleId }
  | { type: "clockStarted"; now: number }
  | { type: "requestSubmitted"; request: Omit<ProjectRequest, "submitted">; now: number }
  | { type: "depositApproved" }
  | { type: "proposalClosed"; reason: "declined" | "expired" }
  | { type: "staffToggled"; staffId: string }
  | { type: "changeEdited"; description: string; costImpact: number; weeksImpact: number }
  | { type: "changeApproved" }
  | { type: "meetingLogged"; meeting: Omit<Meeting, "id"> }
  | { type: "milestoneTwoSet"; complete: boolean }
  | { type: "usageEdited"; key: UsageKey; quantity: number }
  | { type: "payoutApproved" };

export const REQUEST_ID = "REQ-2026-019";
export const PROPOSAL_ID = "PR-041";
export const PROJECT_ID = "NT-PRJ-089";
export const CHANGE_ID = "CR-004";

export const DEPOSIT_RATE = 0.3;
export const SERVICE_CHARGE_RATE = 0.05;
export const BASE_SCHEDULE_WEEKS = 16;
export const PROPOSAL_WINDOW_MS = 48 * 60 * 60 * 1000;

const BASE_ACTIVE_PROJECTS = 12;
const BASE_YTD_REVENUE = 4_280_000;
const BASE_SUPPLIER_PAYOUTS = 38_400;
const PROGRESS_BEFORE_MILESTONE_TWO = 68;
const PROGRESS_AFTER_MILESTONE_TWO = 85;

export const AVERAGE_CLIENT_RATING = 4.8;

export const SOLUTION_TYPES: ReadonlyArray<string> = [
  "E-commerce Platform",
  "Mobile Application",
  "ERP Integration",
  "Data Analytics Dashboard",
  "Custom Web Portal",
];

export const STAFF: ReadonlyArray<StaffMember> = [
  {
    id: "daniel-tan",
    name: "Daniel Tan",
    title: "Backend Engineer",
    discipline: "Backend",
    skills: ["Node.js", "PostgreSQL", "REST APIs"],
    availability: 80,
  },
  {
    id: "nurul-aisyah",
    name: "Nurul Aisyah",
    title: "Senior Backend Engineer",
    discipline: "Backend",
    skills: ["Java", "Spring Boot", "Kafka"],
    availability: 45,
  },
  {
    id: "kevin-wong",
    name: "Kevin Wong",
    title: "Cloud Engineer",
    discipline: "Backend",
    skills: ["Python", "Django", "AWS"],
    availability: 100,
  },
  {
    id: "priya-nair",
    name: "Priya Nair",
    title: "Product Designer",
    discipline: "UI/UX",
    skills: ["Figma", "Design Systems", "React"],
    availability: 60,
  },
  {
    id: "hafiz-rahman",
    name: "Hafiz Rahman",
    title: "UX Researcher",
    discipline: "UI/UX",
    skills: ["UX Research", "Prototyping", "Usability Testing"],
    availability: 90,
  },
  {
    id: "mei-ling-chua",
    name: "Mei Ling Chua",
    title: "Frontend Designer",
    discipline: "UI/UX",
    skills: ["React", "Tailwind CSS", "Accessibility"],
    availability: 30,
  },
  {
    id: "farid-ismail",
    name: "Farid Ismail",
    title: "QA Automation Engineer",
    discipline: "QA",
    skills: ["Cypress", "Test Automation", "CI Pipelines"],
    availability: 75,
  },
  {
    id: "grace-teo",
    name: "Grace Teo",
    title: "Performance Tester",
    discipline: "QA",
    skills: ["JMeter", "Load Testing", "Monitoring"],
    availability: 50,
  },
  {
    id: "arjun-singh",
    name: "Arjun Singh",
    title: "QA Analyst",
    discipline: "QA",
    skills: ["Manual QA", "UAT Coordination", "Test Plans"],
    availability: 100,
  },
];

export const USAGE_LINES: ReadonlyArray<UsageLine> = [
  { key: "servers", label: "Cloud Server (4 vCPU / 16 GB)", unit: "server / month", rate: 480 },
  { key: "databases", label: "Managed Database Instance", unit: "database / month", rate: 720 },
  { key: "storage", label: "Backup Storage", unit: "100 GB / month", rate: 45 },
];

export const INITIAL_STATE: IpmsState = {
  role: undefined,
  request: {
    submitted: false,
    solutionType: "E-commerce Platform",
    targetDate: "2027-03-31",
    budget: 185_000,
    objectives:
      "Replace the legacy online store with a unified retail platform that connects 42 outlets, shortens checkout time and gives head office live sales visibility.",
    features:
      "Customer storefront with product search\nLoyalty points and member accounts\nInventory sync across all outlets\nFPX and card payment gateway\nSales reporting dashboard",
  },
  proposalStatus: "pending",
  proposalIssuedAt: undefined,
  assignedStaffIds: ["daniel-tan", "priya-nair"],
  change: {
    description:
      "Add a real-time stock availability checker to the storefront, including an outlet-level stock API and a store pickup option at checkout.",
    costImpact: 6500,
    weeksImpact: 2,
    unlocked: false,
  },
  meetings: [
    {
      id: "meeting-2",
      date: "2026-11-24",
      time: "10:00",
      agenda: "Sprint 4 demo and payment gateway walkthrough",
      outcomes:
        "Client accepted the checkout flow. FPX sandbox credentials to be shared by Apex Retail finance.",
      loggedBy: "Sarah Lim",
    },
    {
      id: "meeting-1",
      date: "2026-11-10",
      time: "14:30",
      agenda: "Requirements sign-off and design review",
      outcomes:
        "Solution design approved. Loyalty module wireframes need one more revision before build.",
      loggedBy: "Sarah Lim",
    },
  ],
  milestoneTwoComplete: false,
  usage: { servers: 6, databases: 2, storage: 10 },
  payoutApprovedAmount: undefined,
};

function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function cleanQuantity(quantity: number): number {
  if (Number.isNaN(quantity)) {
    return 0;
  }
  return Math.max(0, Math.trunc(quantity));
}

function toggleId(ids: ReadonlyArray<string>, id: string): ReadonlyArray<string> {
  if (ids.includes(id)) {
    return ids.filter((existing) => existing !== id);
  }
  return [...ids, id];
}

export function ipmsReducer(state: IpmsState, action: IpmsAction): IpmsState {
  switch (action.type) {
    case "signedIn": {
      return { ...state, role: action.role };
    }
    case "clockStarted": {
      if (state.proposalIssuedAt !== undefined) {
        return state;
      }
      return { ...state, proposalIssuedAt: action.now };
    }
    case "requestSubmitted": {
      if (state.proposalStatus === "approved") {
        return state;
      }
      return {
        ...state,
        request: { ...action.request, submitted: true },
        proposalStatus: "pending",
        proposalIssuedAt: action.now,
      };
    }
    case "depositApproved": {
      if (state.proposalStatus !== "pending") {
        return state;
      }
      return { ...state, proposalStatus: "approved" };
    }
    case "proposalClosed": {
      if (state.proposalStatus !== "pending") {
        return state;
      }
      return { ...state, proposalStatus: action.reason };
    }
    case "staffToggled": {
      return { ...state, assignedStaffIds: toggleId(state.assignedStaffIds, action.staffId) };
    }
    case "changeEdited": {
      if (state.change.unlocked) {
        return state;
      }
      return {
        ...state,
        change: {
          description: action.description,
          costImpact: Math.max(0, action.costImpact),
          weeksImpact: cleanQuantity(action.weeksImpact),
          unlocked: false,
        },
      };
    }
    case "changeApproved": {
      return { ...state, change: { ...state.change, unlocked: true } };
    }
    case "meetingLogged": {
      const meeting: Meeting = { ...action.meeting, id: `meeting-${state.meetings.length + 1}` };
      return { ...state, meetings: [meeting, ...state.meetings] };
    }
    case "milestoneTwoSet": {
      return { ...state, milestoneTwoComplete: action.complete };
    }
    case "usageEdited": {
      if (state.payoutApprovedAmount !== undefined) {
        return state;
      }
      return { ...state, usage: { ...state.usage, [action.key]: cleanQuantity(action.quantity) } };
    }
    case "payoutApproved": {
      if (state.payoutApprovedAmount !== undefined) {
        return state;
      }
      return { ...state, payoutApprovedAmount: statementTotal(state) };
    }
    default: {
      return state;
    }
  }
}

export function quotedCost(state: IpmsState): number {
  return state.request.budget;
}

export function depositAmount(state: IpmsState): number {
  return roundMoney(quotedCost(state) * DEPOSIT_RATE);
}

export function contractValue(state: IpmsState): number {
  if (state.change.unlocked) {
    return quotedCost(state) + state.change.costImpact;
  }
  return quotedCost(state);
}

export function scheduleWeeks(state: IpmsState): number {
  if (state.change.unlocked) {
    return BASE_SCHEDULE_WEEKS + state.change.weeksImpact;
  }
  return BASE_SCHEDULE_WEEKS;
}

export function overallProgress(state: IpmsState): number {
  if (state.milestoneTwoComplete) {
    return PROGRESS_AFTER_MILESTONE_TWO;
  }
  return PROGRESS_BEFORE_MILESTONE_TWO;
}

export function activeProjects(state: IpmsState): number {
  if (state.proposalStatus === "approved") {
    return BASE_ACTIVE_PROJECTS + 1;
  }
  return BASE_ACTIVE_PROJECTS;
}

export function ytdRevenue(state: IpmsState): number {
  let revenue = BASE_YTD_REVENUE;
  if (state.proposalStatus === "approved") {
    revenue += depositAmount(state);
  }
  if (state.change.unlocked) {
    revenue += state.change.costImpact;
  }
  return revenue;
}

export function lineAmount(state: IpmsState, line: UsageLine): number {
  return state.usage[line.key] * line.rate;
}

export function usageSubtotal(state: IpmsState): number {
  let subtotal = 0;
  for (const line of USAGE_LINES) {
    subtotal += lineAmount(state, line);
  }
  return subtotal;
}

export function serviceCharge(state: IpmsState): number {
  return roundMoney(usageSubtotal(state) * SERVICE_CHARGE_RATE);
}

export function statementTotal(state: IpmsState): number {
  return roundMoney(usageSubtotal(state) + serviceCharge(state));
}

export function supplierPayouts(state: IpmsState): number {
  return BASE_SUPPLIER_PAYOUTS + (state.payoutApprovedAmount ?? 0);
}

export function assignedStaff(state: IpmsState): ReadonlyArray<StaffMember> {
  return STAFF.filter((member) => state.assignedStaffIds.includes(member.id));
}

export function featureList(state: IpmsState): ReadonlyArray<string> {
  return state.request.features
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");
}

export function remainingMs(issuedAt: number, now: number): number {
  return Math.max(0, issuedAt + PROPOSAL_WINDOW_MS - now);
}
