import { asc } from "drizzle-orm";
import { db } from "@/db";
import { vehicles } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader } from "@/components/site/PageHeader";
import { TestDriveForm } from "@/components/vehicles/TestDriveForm";
import { Reveal } from "@/components/ui/Reveal";
import { IMG } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Book a Test Drive",
  description:
    "Reserve a private two-hour test drive in any Apex Motors vehicle — Ferrari, Aston Martin, Lamborghini, Porsche and more.",
};

export default async function TestDrivePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await ensureSeeded();
  const params = await searchParams;
  const user = await getCurrentUser();

  const rows = await db
    .select({
      id: vehicles.id,
      brand: vehicles.brand,
      model: vehicles.model,
      variant: vehicles.variant,
      imageUrl: vehicles.imageUrl,
    })
    .from(vehicles)
    .orderBy(asc(vehicles.brand));

  const preselected = Array.isArray(params.vehicle)
    ? Number(params.vehicle[0])
    : Number(params.vehicle);

  const perks = [
    {
      title: "Two hours, no salesman",
      body: "A dedicated specialist drives with you, or stays in the car if you would rather be alone with it.",
    },
    {
      title: "Your route",
      body: "City, canyon or open highway — we plan the route around what you want to feel, not our demo loop.",
    },
    {
      title: "Full specification review",
      body: "Every option, every material and the real-world running costs explained by a product expert.",
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Private Viewing"
        title="Book your test drive"
        description="Choose the car, pick a time and we will have it prepared, detailed and waiting for you."
        image={IMG.showroom}
      />

      <section className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <TestDriveForm
              vehicles={rows}
              isLoggedIn={Boolean(user)}
              preselectedVehicleId={Number.isFinite(preselected) ? preselected : undefined}
            />
          </Reveal>

          <Reveal delay={0.12}>
            <div className="space-y-4">
              {perks.map((perk) => (
                <div
                  key={perk.title}
                  className="rounded-2xl border border-ash/55 bg-gradient-to-br from-graphite/70 to-carbon/80 p-6"
                >
                  <h3 className="font-display text-base font-semibold text-white">
                    {perk.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-white/50">
                    {perk.body}
                  </p>
                </div>
              ))}

              <div className="rounded-2xl border border-gold/25 bg-gold/[0.06] p-6">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.24em] text-gold">
                  Prefer to talk first?
                </p>
                <p className="mt-3 text-[13.5px] leading-relaxed text-white/60">
                  Call our concierge team on{" "}
                  <a
                    href="tel:+14155550100"
                    className="font-semibold text-champagne underline-offset-4 hover:underline"
                  >
                    +1 (415) 555-0100
                  </a>{" "}
                  or email{" "}
                  <a
                    href="mailto:concierge@apexmotors.com"
                    className="font-semibold text-champagne underline-offset-4 hover:underline"
                  >
                    concierge@apexmotors.com
                  </a>
                  .
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
