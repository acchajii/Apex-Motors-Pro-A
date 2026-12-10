import type { ReactNode } from "react";
import { cn, STATUS_STYLES, titleCase } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "gold",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  tone?: "gold" | "emerald" | "sky" | "rose" | "violet";
}) {
  const tones: Record<string, string> = {
    gold: "text-gold border-gold/25 bg-gold/[0.08]",
    emerald: "text-emerald-300 border-emerald-400/25 bg-emerald-400/[0.08]",
    sky: "text-sky-300 border-sky-400/25 bg-sky-400/[0.08]",
    rose: "text-rose-300 border-rose-400/25 bg-rose-400/[0.08]",
    violet: "text-violet-300 border-violet-400/25 bg-violet-400/[0.08]",
  };

  return (
    <div className="rounded-2xl border border-ash/55 bg-gradient-to-b from-graphite/75 to-carbon/85 p-5 transition-colors duration-300 hover:border-gold/30">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/40">
          {label}
        </p>
        {icon && (
          <span
            className={cn(
              "grid h-9 w-9 shrink-0 place-items-center rounded-lg border",
              tones[tone],
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-[26px] font-bold leading-none text-white">
        {value}
      </p>
      {hint && <p className="mt-2 text-[11.5px] text-white/40">{hint}</p>}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] ring-1",
        STATUS_STYLES[status] ?? "bg-white/5 text-white/60 ring-white/10",
      )}
    >
      {titleCase(status)}
    </span>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-ash/55 bg-gradient-to-b from-graphite/70 to-carbon/85",
        className,
      )}
    >
      {title && (
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ash/50 px-5 py-4">
        <div>
          <h3 className="font-display text-[15px] font-semibold text-white">
            {title}
          </h3>
          {description && (
            <p className="mt-0.5 text-[11.5px] text-white/40">{description}</p>
          )}
        </div>
        {action}
      </div>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-5 overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left">
        {children}
      </table>
    </div>
  );
}

export function Th({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <th
      className={cn(
        "whitespace-nowrap border-b border-ash/50 px-4 py-3 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white/40",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  colSpan,
}: {
  children?: ReactNode;
  className?: string;
  colSpan?: number;
}) {
  return (
    <td
      colSpan={colSpan}
      className={cn(
        "border-b border-ash/35 px-4 py-3.5 align-middle text-[13px] text-white/70",
        className,
      )}
    >
      {children}
    </td>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-ash/70 px-6 py-14 text-center">
      <p className="font-display text-[15px] text-white/70">{title}</p>
      {description && (
        <p className="mx-auto mt-2 max-w-sm text-[12.5px] text-white/40">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function PortalPageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[10.5px] font-bold uppercase tracking-[0.26em] text-gold">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-display text-[clamp(1.5rem,3.2vw,2.1rem)] font-bold tracking-[-0.025em] text-white">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-white/45">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
        {label}
      </span>
      <span className="mt-2 block">{children}</span>
      {hint && <span className="mt-1.5 block text-[11px] text-white/30">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-2.5 text-[13px] text-white placeholder:text-white/25 focus:border-gold/50 focus:outline-none transition-colors";

export const selectClass =
  "w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-2.5 text-[13px] text-white focus:border-gold/50 focus:outline-none transition-colors";
