import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

import { useIpms } from "@/store/ipms-store";
import { PROFILES, VIEW_LABELS, VIEW_PATHS, canOpen } from "@/store/roles";
import type { ViewId } from "@/store/roles";

const LINK_CLASS =
  "mt-5 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90";

function Blocked({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  children: ReactNode;
}): ReactElement {
  return (
    <div className="mx-auto mt-16 max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-panel">
      <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-warning-soft text-warning">
        <Lock className="size-5" aria-hidden="true" />
      </div>
      <h1 className="mt-4 text-lg font-semibold text-foreground">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      {children}
    </div>
  );
}

// Shows a screen only to a signed-in profile whose role is allowed to open it.
export function ViewGate({ view, children }: { view: ViewId; children: ReactNode }): ReactElement {
  const { state } = useIpms();

  if (state.role === undefined) {
    return (
      <div className="min-h-screen bg-background px-4">
        <Blocked title="Sign in to continue" message="Choose a user profile to open NT-IPMS.">
          <Link to="/" className={LINK_CLASS}>
            Go to sign in
          </Link>
        </Blocked>
      </div>
    );
  }

  if (!canOpen(state.role, view)) {
    const profile = PROFILES[state.role];
    return (
      <Blocked
        title="No access for this role"
        message={`${profile.roleLabel} accounts cannot open ${VIEW_LABELS[view]}.`}
      >
        <Link to={VIEW_PATHS[profile.home]} className={LINK_CLASS}>
          Back to {VIEW_LABELS[profile.home]}
        </Link>
      </Blocked>
    );
  }

  return <>{children}</>;
}
