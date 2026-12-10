"use client";

import { BRANDS } from "@/lib/catalog";

export function BrandMarquee() {
  const items = [...BRANDS, ...BRANDS];

  return (
    <div className="relative overflow-hidden border-y border-ash/40 bg-carbon/60 py-6">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-28 bg-gradient-to-r from-void to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-28 bg-gradient-to-l from-void to-transparent" />

      <div className="flex w-max animate-[var(--animate-marquee)] items-center gap-14">
        {items.map((brand, index) => (
          <div
            key={`${brand.name}-${index}`}
            className="group flex shrink-0 items-center gap-3 opacity-45 transition-opacity duration-300 hover:opacity-100"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: brand.accent }}
            />
            <span className="font-display text-[15px] font-semibold tracking-[0.26em] text-white">
              {brand.name.toUpperCase()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
