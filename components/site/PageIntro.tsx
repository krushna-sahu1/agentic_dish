import { cn } from "@/lib/utils";

/** Big page heading used across the guest site: mono eyebrow, display title, optional lead and actions. */
export function PageIntro({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-12", className)}>
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-4 text-balance font-display text-[3rem] leading-[0.92] sm:text-[4.5rem]">{title}</h1>
        {description && <p className="mt-5 max-w-xl text-pretty text-[17px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** The one saffron word in a heading. */
export function Accent({ children }: { children: React.ReactNode }) {
  return <span className="text-saffron">{children}</span>;
}
