import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { vehicles } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { Hero } from "@/components/home/Hero";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import {
  BrandsSection,
  CtaBand,
  FeaturedFleet,
  ProcessSection,
  StatsBand,
  Testimonials,
  WhyApex,
} from "@/components/home/sections";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeeded();

  const featured = await db
    .select()
    .from(vehicles)
    .where(eq(vehicles.featured, true))
    .orderBy(desc(vehicles.createdAt))
    .limit(6);

  const cardData = featured.map((v) => ({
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
      <Hero />
      <BrandMarquee />
      <FeaturedFleet vehicles={cardData} />
      <StatsBand />
      <WhyApex />
      <ProcessSection />
      <BrandsSection />
      <Testimonials />
      <CtaBand />
    </>
  );
}
