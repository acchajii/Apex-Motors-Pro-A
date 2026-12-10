import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("group flex items-center gap-2.5", className)}
      aria-label="Apex Motors home"
    >
      <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-champagne via-gold to-[#8a6c12] shadow-[0_0_26px_-8px_var(--color-gold)] transition-transform duration-500 group-hover:scale-105">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-void" fill="currentColor">
          <path d="M12 2 3.5 20.5h3.1L12 9.9l5.4 10.6h3.1L12 2Zm0 5.6 2.9 5.7H9.1L12 7.6Z" />
        </svg>
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[17px] font-bold tracking-[0.24em] text-white">
            APEX
          </span>
          <span className="mt-0.5 text-[8.5px] font-medium tracking-[0.46em] text-gold/85">
            MOTORS
          </span>
        </span>
      )}
    </Link>
  );
}
