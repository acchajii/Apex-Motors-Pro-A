import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { ArrowRight } from "lucide-react";
import { db } from "@/db";
import { vehicles } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { PageHeader } from "@/components/site/PageHeader";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { BRANDS } from "@/lib/catalog";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Our Marques",
  description:
    "Apex Motors is an authorised retailer for Aston Martin, Ferrari, BMW, Mercedes-Benz, Lamborghini, Porsche, Audi, Range Rover and Bentley.",
};

export default async function BrandsPage() {
  await ensureSeeded();

  const counts = await db
    .select({ brand: vehicles.brand, value: count(vehicles.id) })
    .from(vehicles)
    .groupBy(vehicles.brand);

  const priceRows = await db
    .select({ brand: vehicles.brand, price: vehicles.price })
    .from(vehicles);

  const stats = new Map(
    counts.map((row) => [row.brand, { count: Number(row.value), prices: [] as number[] }]),
  );
  for (const row of priceRows) {
    stats.get(row.brand)?.prices.push(Number(row.price));
  }

  return (
    <>
      <PageHeader
        eyebrow="Authorised retailer"
        title="Nine marques. One obsession."
        description="We hold franchise relationships with the world's great performance and luxury manufacturers — factory trained, fully accredited and backed by genuine parts."
        image="/images/showroom-interior.jpg"
      />

      <section className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8">
        <Stagger className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" gap={0.07}>
          {BRANDS.map((brand) => {
            const stat = stats.get(brand.name);
            const from = stat?.prices.length ? Math.min(...stat.prices) : 0;
            return (
              <StaggerItem key={brand.name}>
                <div className="group h-full overflow-hidden rounded-3xl border border-ash/55 bg-gradient-to-b from-graphite/75 to-carbon/85 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-[0_30px_60px_-36px_rgba(201,162,39,0.45)]">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={brand.hero}
                      alt={`${brand.name}`}
                      className="h-full w-full object-cover opacity-80 transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-void via-void/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <p className="text-[10px] uppercase tracking-[0.24em] text-white/50">
                        {brand.country} · Est. {brand.founded}
                      </p>
                      <h2 className="mt-1.5 font-display text-2xl font-bold text-white">
                        {brand.name}
                      </h2>
                    </div>
                    <span
                      className="absolute right-5 top-5 h-2 w-2 rounded-full ring-4 ring-void/40"
                      style={{ backgroundColor: brand.accent }}
                    />
                  </div>

                  <div className="p-6">
                    <p className="text-[13px] leading-relaxed text-white/50">
                      {brand.blurb}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-ash/50 pt-4">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                          In stock
                        </p>
                        <p className="text-[13px] font-semibold text-gold">
                          {stat?.count ?? 0} vehicle{(stat?.count ?? 0) === 1 ? "" : "s"}
                        </p>
                      </div>
                      {from > 0 && (
                        <div className="text-right">
                          <p className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                            From
                          </p>
                          <p className="text-[13px] font-semibold text-white/80">
                            {formatCurrency(from)}
                          </p>
                        </div>
                      )}
                      <Link
                        href={`/vehicles?brand=${encodeURIComponent(brand.name)}`}
                        className="grid h-10 w-10 place-items-center rounded-full border border-ash/60 text-white/60 transition-all duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-void"
                        aria-label={`View ${brand.name} inventory`}
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>

        <Reveal delay={0.1}>
          <div className="mt-14 rounded-3xl border border-gold/25 bg-gradient-to-br from-graphite/80 via-carbon to-void p-9 text-center">
            <h3 className="font-display text-2xl font-semibold text-white">
              Looking for something specific?
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-white/50">
              We source to order for marques and specifications not currently in
              our showroom — including left-hand drive, bespoke paint and
              factory delivery programmes.
            </p>
            <Link
              href="/contact"
              className="btn-shine mt-7 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-7 py-3.5 text-[13px] font-bold tracking-wide text-void"
            >
              Request a source
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}

export { eq };
