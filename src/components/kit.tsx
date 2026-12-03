import type { ComponentProps, ReactElement, ReactNode } from "react";

import { cn } from "@/lib/utils";

export type Tone = "neutral" | "info" | "success" | "warning" | "danger";

const TONE_CLASS: Record<Tone, string> = {
  neutral: "bg-muted text-muted-foreground border-border",
  info: "bg-primary-soft text-accent-foreground border-primary/20",
  success: "bg-success-soft text-success border-success/25",
  warning: "bg-warning-soft text-warning border-warning/25",
  danger: "bg-destructive-soft text-destructive border-destructive/25",
};

export const INPUT_CLASS =
  "w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground shadow-xs outline-hidden transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }): ReactElement {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        TONE_CLASS[tone],
      )}
    >
      {children}
    </span>
  );
}

export function RefCode({ children }: { children: ReactNode }): ReactElement {
  return (
    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-medium text-secondary-foreground">
      #{children}
    </span>
  );
}

interface PanelProps {
  title?: string;
  description?: string;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Panel({
  title,
  description,
  aside,
  className,
  children,
}: PanelProps): ReactElement {
  return (
    <section className={cn("rounded-xl border border-border bg-card shadow-panel", className)}>
      {title !== undefined && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            {description !== undefined && (
              <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          {aside}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  code?: string;
  aside?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  code,
  aside,
}: PageHeaderProps): ReactElement {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-widest text-primary uppercase">{eyebrow}</p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          {code !== undefined && <RefCode>{code}</RefCode>}
        </div>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>
      {aside}
    </div>
  );
}

type ButtonVariant = "primary" | "outline" | "success" | "danger";

const BUTTON_CLASS: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  outline: "border border-input bg-card text-foreground hover:bg-muted",
  success: "bg-success text-success-foreground hover:bg-success/90",
  danger: "border border-destructive/30 bg-card text-destructive hover:bg-destructive-soft",
};

interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
}

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...rest
}: ButtonProps): ReactElement {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50",
        BUTTON_CLASS[variant],
        className,
      )}
      {...rest}
    />
  );
}

interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string | undefined;
  hint?: string;
  children: ReactNode;
}

export function Field({ label, htmlFor, error, hint, children }: FieldProps): ReactElement {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {hint !== undefined && error === undefined && (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      )}
      {error !== undefined && <p className="mt-1 text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

export function Stat({
  label,
  value,
  note,
}: {
  label: string;
  value: ReactNode;
  note?: string;
}): ReactElement {
  return (
    <div className="rounded-lg border border-border bg-background px-4 py-3">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 font-mono text-lg font-semibold text-foreground">{value}</p>
      {note !== undefined && <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }): ReactElement {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 w-full overflow-hidden rounded-full bg-muted"
    >
      <div
        className="h-full rounded-full bg-primary transition-all duration-500"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export function ReadOnlyNote({ children }: { children: ReactNode }): ReactElement {
  return (
    <p className="rounded-md border border-dashed border-border bg-muted px-3 py-2 text-xs text-muted-foreground">
      {children}
    </p>
  );
}
