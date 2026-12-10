import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq, ne } from "drizzle-orm";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Fuel,
  Gauge,
  Palette,
  Settings2,
  Sparkles,
  Timer,
  Weight,
  Zap,
} from "lucide-react";
import { db } from "@/db";
import { vehicles } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { getCurrentUser } from "@/lib/auth";
import { Gallery } from "@/components/vehicles/Gallery";
import { PurchasePanel } from "@/components/vehicles/PurchasePanel";
import { VehicleCard, type VehicleCardData } from "@/components/ui/VehicleCard";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/home/sections";
import { formatCurrency, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  await ensureSeeded();
  const rows = await db
    .select()
    .from(vehicles)
    .where(eq(vehicles.slug, slug))
    .limit(1);
  const vehicle = rows[0];
  if (!vehicle) return { title: "Vehicle not found" };
  return {
    title: `${vehicle.brand} ${vehicle.variant} (${vehicle.year})`,
    description: `${vehicle.description.slice(0, 160)} — ${formatCurrency(vehicle.price)} at Apex Motors.`,
    openGraph: {
      title: `${vehicle.brand} ${vehicle.variant}`,
      description: vehicle.description.slice(0, 160),
      images: [vehicle.imageUrl],
    },
  };
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Params;
}) {
  await ensureSeeded();
  const { slug } = await params;

  const rows = await db.select().from(vehicles).where(eq(vehicles.slug, slug)).limit(1);
  const vehicle = rows[0];
  if (!vehicle) notFound();

  const user = await getCurrentUser();

  const relatedRows = await db
    .select()
    .from(vehicles)
    .where(ne(vehicles.id, vehicle.id))
    .orderBy(asc(vehicles.brand))
    .limit(3);

  const related: VehicleCardData[] = relatedRows.map((v) => ({
    id: v.id,
    slug: v.slug,
    brand: v.brand,
    model: v.model,
    variant: v.variant,
    year: v.year,
    price: v.price,
    mileage: v.mileage,
    fuelType: v.fuelType,
    transmission: v.transmission,
    powerHp: v.powerHp,
    acceleration: v.acceleration,
    bodyType: v.bodyType,
    exteriorColor: v.exteriorColor,
    imageUrl: v.imageUrl,
    status: v.status,
    featured: v.featured,
  }));

  const specs = [
    { icon: Zap, label: "Power", value: `${formatNumber(vehicle.powerHp)} hp` },
    { icon: Weight, label: "Torque", value: `${formatNumber(vehicle.torqueNm)} Nm` },
    { icon: Timer, label: "0–60 mph", value: `${vehicle.acceleration}s` },
    { icon: Gauge, label: "Top speed", value: `${formatNumber(vehicle.topSpeedKph)} km/h` },
    { icon: Settings2, label: "Transmission", value: vehicle.transmission },
    { icon: Fuel, label: "Powertrain", value: vehicle.fuelType },
    { icon: Sparkles, label: "Engine", value: vehicle.engine },
    { icon: Palette, label: "Exterior", value: vehicle.exteriorColor },
  ];

  return (
    <>
      {/* Breadcrumb */}
      <div className="mx-auto max-w-[1400px] px-5 pt-28 sm:px-8">
        <nav className="flex items-center gap-2 text-[12px] text-white/40">
          <Link href="/" className="transition-colors hover:text-gold">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/vehicles" className="transition-colors hover:text-gold">
            Inventory
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="truncate text-white/70">
            {vehicle.brand} {vehicle.model}
          </span>
        </nav>
      </div>

      <section className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.65fr_1fr]">
          {/* Left column */}
          <div>
            <Reveal>
              <Gallery
                images={[vehicle.imageUrl, ...(vehicle.gallery ?? [])]}
                alt={`${vehicle.brand} ${vehicle.variant}`}
              />
            </Reveal>

            <Reveal delay={0.08}>
              <div className="mt-9">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.28em] text-gold">
                  {vehicle.brand} · {vehicle.bodyType}
                </span>
                <h1 className="mt-3 font-display text-[clamp(2rem,4.6vw,3.4rem)] font-bold leading-[1.03] tracking-[-0.03em] text-white">
                  {vehicle.variant}
                </h1>
                <p className="mt-2 text-[13.5px] text-white/45">
                  {vehicle.year} model · {formatNumber(vehicle.mileage)} miles ·{" "}
                  {vehicle.interiorColor}
                </p>
              </div>
            </Reveal>

            {/* Spec grid */}
            <Reveal delay={0.14}>
              <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ash/55 bg-ash/25 sm:grid-cols-4">
                {specs.map((spec) => (
                  <div key={spec.label} className="bg-carbon/90 p-4">
                    <spec.icon className="h-4 w-4 text-gold/80" />
                    <p className="mt-2.5 text-[10px] uppercase tracking-[0.16em] text-white/35">
                      {spec.label}
                    </p>
                    <p className="mt-1 text-[13px] font-semibold leading-snug text-white">
                      {spec.value}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Description */}
            <Reveal delay={0.18}>
              <div className="mt-10">
                <h2 className="font-display text-xl font-semibold text-white">
                  About this car
                </h2>
                <p className="mt-4 text-[14.5px] leading-[1.85] text-white/60">
                  {vehicle.description}
                </p>
              </div>
            </Reveal>

            {/* Features */}
            <Reveal delay={0.22}>
              <div className="mt-10">
                <h2 className="font-display text-xl font-semibold text-white">
                  Key features
                </h2>
                <div className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {(vehicle.features ?? []).map((feature) => (
                    <div key={feature} className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-gold/15">
                        <Check className="h-2.5 w-2.5 text-gold" strokeWidth={3.5} />
                      </span>
                      <span className="text-[13.5px] leading-relaxed text-white/65">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Options */}
            <Reveal delay={0.26}>
              <div className="mt-10">
                <h2 className="font-display text-xl font-semibold text-white">
                  Available options &amp; packages
                </h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {(vehicle.options ?? []).map((option) => (
                    <div
                      key={option}
                      className="group flex items-center gap-3 rounded-xl border border-ash/50 bg-graphite/40 px-4 py-3 transition-colors duration-300 hover:border-gold/40 hover:bg-graphite/70"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold/70" />
                      <span className="text-[13px] text-white/65 transition-colors group-hover:text-white/85">
                        {option}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right column — sticky purchase panel */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <PurchasePanel
              vehicleId={vehicle.id}
              slug={vehicle.slug}
              price={Number(vehicle.price)}
              stock={vehicle.stock}
              status={vehicle.status}
              isLoggedIn={Boolean(user)}
              variant={`${vehicle.brand} ${vehicle.variant}`}
            />
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="border-t border-ash/40 py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              align="left"
              eyebrow="You may also like"
              title="More from the collection"
            />
            <Link
              href="/vehicles"
              className="group inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/[0.07] px-5 py-2.5 text-[12.5px] font-semibold text-champagne transition-colors hover:bg-gold hover:text-void"
            >
              All vehicles
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item, index) => (
              <VehicleCard key={item.id} vehicle={item} index={index} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
