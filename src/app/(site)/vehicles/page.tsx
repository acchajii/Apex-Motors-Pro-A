import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { vehicles } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { PageHeader } from "@/components/site/PageHeader";
import { InventoryBrowser } from "@/components/vehicles/InventoryBrowser";
import { IMG } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Luxury & Performance Inventory",
  description:
    "Browse the full Apex Motors inventory — Aston Martin, Ferrari, BMW M, Mercedes-AMG, Lamborghini, Porsche, Audi RS, Range Rover and Bentley.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function VehiclesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await ensureSeeded();
  const params = await searchParams;

  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;

  const rows = await db
    .select()
    .from(vehicles)
    .orderBy(desc(vehicles.featured), asc(vehicles.brand));

  const cardData = rows.map((v) => ({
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

  return (
    <>
      <PageHeader
        eyebrow="The Collection"
        title="Every vehicle we are proud to stand behind"
        description="Sixteen hand-picked machines, each fully certified, priced transparently and available to drive today."
        image={IMG.showroom}
      />
      <InventoryBrowser
        vehicles={cardData}
        initialBrand={first(params.brand)}
        initialBodyType={first(params.bodyType)}
        initialFuelType={first(params.fuelType)}
        initialFeatured={first(params.featured) === "1"}
      />
    </>
  );
}

export { eq };
