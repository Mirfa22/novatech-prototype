import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck } from "lucide-react";
import type { ReactElement } from "react";

import { pageMeta } from "@/lib/page-meta";
import type { RoleId } from "@/store/ipms-model";
import { useIpms } from "@/store/ipms-store";
import { PROFILES, ROLE_ORDER, VIEW_LABELS, VIEW_PATHS } from "@/store/roles";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: pageMeta(
      "Sign in",
      "Sign in to NovaTech Solutions' IT Project Management System as a client, project manager, team member, supplier, finance officer, admin or management.",
    ),
  }),
  component: SignInPage,
});

function SignInPage(): ReactElement {
  const { state, dispatch } = useIpms();
  const navigate = useNavigate();

  function signIn(role: RoleId): void {
    dispatch({ type: "signedIn", role });
    void navigate({ to: VIEW_PATHS[PROFILES[role].home] });
  }

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="flex flex-col justify-between gap-10 bg-sidebar px-8 py-10 text-sidebar-foreground lg:px-12 lg:py-14">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 64 64" className="size-10" aria-hidden="true">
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
          <div>
            <p className="text-sm font-semibold text-sidebar-accent-foreground">
              NovaTech Solutions
            </p>
            <p className="font-mono text-[11px] tracking-wider text-sidebar-primary">NT-IPMS</p>
          </div>
        </div>
        <div>
          <h1 className="text-3xl leading-tight font-semibold tracking-tight text-sidebar-accent-foreground lg:text-4xl">
            IT Project Management System
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-sidebar-foreground">
            One workspace for client requests, proposals and deposits, resourcing, change control,
            supplier statements and executive reporting.
          </p>
        </div>
        <p className="flex items-center gap-2 text-xs text-sidebar-foreground/70">
          <ShieldCheck className="size-4 text-sidebar-primary" aria-hidden="true" />
          Role-based access: each profile sees only its own menus.
        </p>
      </aside>

      <main className="flex items-center px-6 py-10 sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-primary uppercase">Sign in</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            Choose a user profile
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Signing in opens that role&apos;s home screen and limits the menu to what the role may
            use.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {ROLE_ORDER.map((role) => {
              const profile = PROFILES[role];
              const current = state.role === role;
              return (
                <li key={role}>
                  <button
                    type="button"
                    onClick={() => {
                      signIn(role);
                    }}
                    className="group flex w-full items-center gap-3 rounded-xl border border-border bg-card p-4 text-left shadow-panel outline-hidden transition-colors hover:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/40"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-accent-foreground">
                      {profile.initials}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold tracking-wide text-primary uppercase">
                        {profile.roleLabel}
                        {current && " · signed in"}
                      </span>
                      <span className="block truncate text-sm font-semibold text-foreground">
                        {profile.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {profile.organisation} · opens {VIEW_LABELS[profile.home]}
                      </span>
                    </span>
                    <ArrowRight
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </main>
    </div>
  );
}
