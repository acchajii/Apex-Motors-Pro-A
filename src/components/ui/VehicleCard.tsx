"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Gauge, Fuel, Settings2 } from "lucide-react";
import { VehicleImage } from "@/components/ui/VehicleImage";
import { cn, formatCurrency, formatNumber } from "@/lib/utils";

export type VehicleCardData = {
  id: number;
  slug: string;
  brand: string;
  model: string;
  variant: string;
  year: number;
  price: string;
  mileage: number;
  fuelType: string;
  transmission: string;
  powerHp: number;
  acceleration: string;
  bodyType: string;
  exteriorColor: string;
  imageUrl: string;
  status: string;
  featured: boolean;
};

export function VehicleCard({
  vehicle,
  priority = false,
  index = 0,
}: {
  vehicle: VehicleCardData;
  priority?: boolean;
  index?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [8, -8]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-10, 10]), {
    stiffness: 260,
    damping: 22,
  });

  return (
    <motion.article
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.65, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="group relative"
      style={{ perspective: 1200 }}
    >
      <motion.div
        ref={ref}
        onMouseMove={(event) => {
          const rect = ref.current?.getBoundingClientRect();
          if (!rect) return;
          mx.set((event.clientX - rect.left) / rect.width);
          my.set((event.clientY - rect.top) / rect.height);
        }}
        onMouseLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        style={{ rotateX, rotateY }}
        className="card-sheen h-full overflow-hidden rounded-2xl border border-ash/60 bg-carbon/80 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.9)] transition-colors duration-500 group-hover:border-gold/45"
      >
        <Link
          href={`/vehicles/${vehicle.slug}`}
          className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <div className="relative overflow-hidden">
            <VehicleImage
              src={vehicle.imageUrl}
              alt={`${vehicle.brand} ${vehicle.variant}`}
              priority={priority}
              className="aspect-[16/10] w-full"
              imgClassName="transition-transform duration-[1100ms] ease-out group-hover:scale-[1.09]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void via-void/10 to-transparent opacity-90" />

            <div className="absolute left-4 top-4 flex items-center gap-2">
              <span className="rounded-full border border-gold/35 bg-void/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold backdrop-blur">
                {vehicle.bodyType}
              </span>
              {vehicle.featured && (
                <span className="rounded-full border border-white/15 bg-void/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80 backdrop-blur">
                  Featured
                </span>
              )}
            </div>

            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-white/55">
                  {vehicle.brand}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold leading-tight text-white">
                  {vehicle.model}
                </h3>
                <p className="text-xs text-white/55">{vehicle.variant}</p>
              </div>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 text-white/70 transition-all duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-void">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </div>

          <div className="space-y-4 p-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-white/40">
                  From
                </p>
                <p className="font-display text-2xl font-semibold text-gold">
                  {formatCurrency(vehicle.price)}
                </p>
              </div>
              <p className="text-right text-[11px] text-white/40">
                {vehicle.year} · {formatNumber(vehicle.mileage)} mi
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-ash/50 pt-3">
              <Spec icon={<Gauge className="h-3.5 w-3.5" />} value={`${vehicle.powerHp} hp`} />
              <Spec
                icon={<Fuel className="h-3.5 w-3.5" />}
                value={vehicle.fuelType.split(" ")[0]}
              />
              <Spec
                icon={<Settings2 className="h-3.5 w-3.5" />}
                value={`${vehicle.acceleration}s`}
                label="0-60"
              />
            </div>
          </div>
        </Link>
      </motion.div>
    </motion.article>
  );
}

function Spec({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label?: string;
}) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-1 text-gold/70">
        {icon}
        {label ? (
          <span className="text-[9px] uppercase tracking-[0.14em] text-white/35">
            {label}
          </span>
        ) : null}
      </div>
      <p className="mt-1 truncate text-[11px] font-medium text-white/70">{value}</p>
    </div>
  );
}

export function VehicleCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-ash/50 bg-carbon/70">
      <div className="aspect-[16/10] w-full animate-pulse bg-gradient-to-br from-steel/70 via-graphite to-void" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-ash/60" />
        <div className="h-6 w-2/3 animate-pulse rounded bg-ash/50" />
        <div className="h-3 w-1/4 animate-pulse rounded bg-ash/40" />
      </div>
    </div>
  );
}

export { cn };
