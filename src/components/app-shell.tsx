import { Link, useRouterState } from "@tanstack/react-router";
import {
  CalendarCheck,
  ClipboardList,
  FilePlus2,
  GitPullRequestArrow,
  LayoutDashboard,
  Menu,
  ReceiptText,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { cn } from "@/lib/utils";
import { useIpms } from "@/store/ipms-store";
import { PROFILES, VIEW_LABELS, VIEW_ORDER, VIEW_PATHS } from "@/store/roles";
import type { Profile, ViewId } from "@/store/roles";

const VIEW_ICONS: Record<ViewId, LucideIcon> = {
  request: FilePlus2,
  proposal: ClipboardList,
  resources: Users,
  change: GitPullRequestArrow,
  meetings: CalendarCheck,
  supplier: ReceiptText,
  executive: LayoutDashboard,
};

function BrandMark(): ReactElement {
  return (
    <svg viewBox="0 0 64 64" className="size-9 shrink-0" aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-sidebar-accent" />
      <path
        d="M18 46V18l28 28V18"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-sidebar-primary"
      />
    </svg>
  );
}

function SidebarNav({
  profile,
  onNavigate,
}: {
  profile: Profile;
  onNavigate: () => void;
}): ReactElement {
  const pathname = useRouterState({ select: (router) => router.location.pathname });
  const views = VIEW_ORDER.filter((view) => profile.views.includes(view));

  return (
    <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
      <p className="px-3 pb-2 text-[11px] font-semibold tracking-widest text-sidebar-foreground/60 uppercase">
        Workspace
      </p>
      <ul className="space-y-1">
        {views.map((view) => {
          const Icon = VIEW_ICONS[view];
          const active = pathname === VIEW_PATHS[view];
          return (
            <li key={view}>
              <Link
                to={VIEW_PATHS[view]}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon
                  className={cn("size-4 shrink-0", active && "text-sidebar-primary")}
                  aria-hidden="true"
                />
                <span className="truncate">{VIEW_LABELS[view]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// The signed-in frame: role-filtered sidebar and a header naming the current user.
export function AppShell({ children }: { children: ReactNode }): ReactElement {
  const { state } = useIpms();
  const pathname = useRouterState({ select: (router) => router.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);

  if (state.role === undefined || pathname === "/") {
    return <>{children}</>;
  }

  const profile = PROFILES[state.role];
  const currentView = VIEW_ORDER.find((view) => VIEW_PATHS[view] === pathname);

  return (
    <div className="flex min-h-screen w-full bg-background">
      {menuOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-foreground/40 lg:hidden"
          onClick={() => {
            setMenuOpen(false);
          }}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          menuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-4">
          <BrandMark />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-sidebar-accent-foreground">
              NovaTech Solutions
            </p>
            <p className="font-mono text-[11px] tracking-wider text-sidebar-primary">NT-IPMS</p>
          </div>
          <button
            type="button"
            aria-label="Close menu"
            className="rounded-md p-1 text-sidebar-foreground hover:bg-sidebar-accent lg:hidden"
            onClick={() => {
              setMenuOpen(false);
            }}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <SidebarNav
          profile={profile}
          onNavigate={() => {
            setMenuOpen(false);
          }}
        />
        <div className="border-t border-sidebar-border px-5 py-4 text-xs text-sidebar-foreground/70">
          <p>Signed in as</p>
          <p className="mt-0.5 font-medium text-sidebar-accent-foreground">{profile.roleLabel}</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-card/90 px-4 py-3 backdrop-blur-sm sm:px-6">
          <button
            type="button"
            aria-label="Open menu"
            className="rounded-md border border-input p-2 text-foreground hover:bg-muted lg:hidden"
            onClick={() => {
              setMenuOpen(true);
            }}
          >
            <Menu className="size-4" aria-hidden="true" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="hidden text-xs text-muted-foreground sm:block">
              IT Project Management System
            </p>
            <p className="truncate text-sm font-semibold text-foreground">
              {currentView === undefined ? "NT-IPMS" : VIEW_LABELS[currentView]}
            </p>
          </div>
          <div
            data-testid="profile-badge"
            className="flex items-center gap-3 rounded-full border border-border bg-background py-1 pr-3 pl-1"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {profile.initials}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold text-foreground">
                {profile.name}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {profile.roleLabel}
                <span className="hidden sm:inline"> · {profile.organisation}</span>
              </span>
            </span>
          </div>
          <Link
            to="/"
            className="shrink-0 rounded-md border border-input bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Switch user
          </Link>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
