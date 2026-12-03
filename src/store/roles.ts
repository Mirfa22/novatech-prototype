import type { RoleId } from "./ipms-model";

export type ViewId =
  "request" | "proposal" | "resources" | "change" | "meetings" | "supplier" | "executive";

export type Capability =
  | "submitRequest"
  | "decideProposal"
  | "assignStaff"
  | "editChange"
  | "approveChange"
  | "logMeeting"
  | "completeMilestone"
  | "editUsage"
  | "approvePayout";

export interface Profile {
  role: RoleId;
  name: string;
  roleLabel: string;
  organisation: string;
  initials: string;
  home: ViewId;
  views: ReadonlyArray<ViewId>;
}

export const VIEW_ORDER: ReadonlyArray<ViewId> = [
  "request",
  "proposal",
  "resources",
  "change",
  "meetings",
  "supplier",
  "executive",
];

export const VIEW_PATHS = {
  request: "/request",
  proposal: "/proposal",
  resources: "/resources",
  change: "/change-request",
  meetings: "/meetings",
  supplier: "/supplier",
  executive: "/executive",
} as const satisfies Record<ViewId, string>;

export const VIEW_LABELS: Record<ViewId, string> = {
  request: "Submit Project Request",
  proposal: "Proposal & Deposit",
  resources: "Resource Allocation",
  change: "Change Requests",
  meetings: "Meetings & Milestones",
  supplier: "Supplier Statement",
  executive: "Executive Dashboard",
};

export const PROFILES: Record<RoleId, Profile> = {
  client: {
    role: "client",
    name: "Aiman Hakim",
    roleLabel: "Client",
    organisation: "Apex Retail Sdn Bhd",
    initials: "AH",
    home: "request",
    views: ["request", "proposal", "change", "meetings"],
  },
  pm: {
    role: "pm",
    name: "Sarah Lim",
    roleLabel: "Project Manager",
    organisation: "NovaTech Solutions",
    initials: "SL",
    home: "resources",
    views: ["proposal", "resources", "change", "meetings"],
  },
  team: {
    role: "team",
    name: "Daniel Tan",
    roleLabel: "Team Member",
    organisation: "Backend Engineer",
    initials: "DT",
    home: "meetings",
    views: ["resources", "change", "meetings"],
  },
  supplier: {
    role: "supplier",
    name: "CloudHost MY",
    roleLabel: "External Supplier",
    organisation: "Cloud infrastructure partner",
    initials: "CH",
    home: "supplier",
    views: ["supplier"],
  },
  finance: {
    role: "finance",
    name: "Ahmad Razak",
    roleLabel: "Finance Officer",
    organisation: "NovaTech Solutions",
    initials: "AR",
    home: "supplier",
    views: ["proposal", "supplier", "executive"],
  },
  admin: {
    role: "admin",
    name: "Ravi Kumar",
    roleLabel: "System Admin",
    organisation: "NovaTech Solutions",
    initials: "RK",
    home: "executive",
    views: VIEW_ORDER,
  },
  management: {
    role: "management",
    name: "Dato' Lim Wei",
    roleLabel: "Management",
    organisation: "NovaTech Solutions",
    initials: "LW",
    home: "executive",
    views: ["proposal", "meetings", "executive"],
  },
};

export const ROLE_ORDER: ReadonlyArray<RoleId> = [
  "client",
  "pm",
  "team",
  "supplier",
  "finance",
  "admin",
  "management",
];

const CAPABILITY_ROLES: Record<Capability, ReadonlyArray<RoleId>> = {
  submitRequest: ["client", "admin"],
  decideProposal: ["client", "admin"],
  assignStaff: ["pm", "admin"],
  editChange: ["pm", "admin"],
  approveChange: ["client", "admin"],
  logMeeting: ["pm", "admin"],
  completeMilestone: ["pm", "admin"],
  editUsage: ["supplier", "admin"],
  approvePayout: ["finance", "admin"],
};

export function canOpen(role: RoleId, view: ViewId): boolean {
  return PROFILES[role].views.includes(view);
}

export function can(role: RoleId | undefined, capability: Capability): boolean {
  if (role === undefined) {
    return false;
  }
  return CAPABILITY_ROLES[capability].includes(role);
}
