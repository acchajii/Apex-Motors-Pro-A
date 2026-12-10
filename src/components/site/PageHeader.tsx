import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  image,
  children,
  compact = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  image?: string;
  children?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <section
      className={cn(
        "relative flex items-end overflow-hidden border-b border-ash/40 bg-void",
        compact ? "pb-12 pt-32" : "pb-16 pt-40",
      )}
    >
      {image && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-void via-void/80 to-void/50" />
        </>
      )}
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-20" />
      <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-gold/[0.09] blur-[110px]" />

      <div className="relative mx-auto w-full max-w-[1400px] px-5 sm:px-8">
        <Reveal>
          <span className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.3em] text-gold">
            <span className="h-px w-7 bg-gold/50" />
            {eyebrow}
          </span>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2rem,5.2vw,3.9rem)] font-bold leading-[1.03] tracking-[-0.032em] text-white">
            {title}
          </h1>
        </Reveal>
        {description && (
          <Reveal delay={0.16}>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-white/50">
              {description}
            </p>
          </Reveal>
        )}
        {children && (
          <Reveal delay={0.24}>
            <div className="mt-8">{children}</div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
