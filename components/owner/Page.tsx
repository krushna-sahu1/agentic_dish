import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Standard dashboard page container + header (title, optional description and actions). */
export function DashboardPage({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1320px] px-4 py-7 sm:px-6 lg:px-10 lg:py-10", className)}>{children}</div>;
}

export function PageHeader({ title, description, actions, eyebrow }: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; eyebrow?: React.ReactNode }) {
  return (
    <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
      <div className="min-w-0">
        {eyebrow && <div className="eyebrow mb-3">{eyebrow}</div>}
        <h1 className="text-balance font-display text-[2.5rem] leading-[0.95] sm:text-[3.25rem]">{title}</h1>
        {description && <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Joined row of stat cells with hairline dividers (the home page's grid style). */
export function StatGrid({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border bg-border", className)} {...props}>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  highlight,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon: LucideIcon;
  highlight?: boolean;
}) {
  return (
    <div className={cn("flex flex-col bg-card p-5 sm:p-6", highlight && "bg-saffron-soft")}>
      <div className="flex items-center justify-between gap-2">
        <p className={cn("eyebrow", highlight && "!text-saffron-ink")}>{label}</p>
        <Icon className={cn("size-4", highlight ? "text-saffron-ink" : "text-muted-foreground")} aria-hidden />
      </div>
      <p className="mt-5 font-display text-[2.4rem] leading-none tabular-nums sm:text-[2.9rem]">{value}</p>
      {hint && <div className="mt-3 text-[13px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

/** Card with a header row; used for dashboard widgets. */
export function Panel({ title, description, action, children, className }: { title: string; description?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-[24px] border bg-card", className)} aria-label={title}>
      <div className="flex items-start justify-between gap-3 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <h2 className="font-display text-[1.6rem] leading-tight">{title}</h2>
          {description && <p className="mt-1.5 text-[13px] text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
