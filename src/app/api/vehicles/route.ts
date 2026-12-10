import { and, asc, desc, eq, gte, ilike, lte, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { vehicles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { jsonError, jsonOk, parseBody } from "@/lib/api";
import { ensureSeeded } from "@/lib/seed";
import { z } from "zod";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await ensureSeeded();
  const url = new URL(request.url);

  const brand = url.searchParams.get("brand");
  const bodyType = url.searchParams.get("bodyType");
  const fuelType = url.searchParams.get("fuelType");
  const status = url.searchParams.get("status");
  const featured = url.searchParams.get("featured");
  const search = url.searchParams.get("q");
  const minPrice = Number(url.searchParams.get("minPrice") ?? 0);
  const maxPrice = Number(url.searchParams.get("maxPrice") ?? Number.MAX_SAFE_INTEGER);
  const sort = url.searchParams.get("sort") ?? "featured";

  const filters: SQL[] = [];
  if (brand && brand !== "all") filters.push(eq(vehicles.brand, brand));
  if (bodyType && bodyType !== "all") filters.push(eq(vehicles.bodyType, bodyType));
  if (fuelType && fuelType !== "all") filters.push(eq(vehicles.fuelType, fuelType));
  if (status && status !== "all") {
    filters.push(
      eq(
        vehicles.status,
        status as "available" | "reserved" | "sold" | "incoming",
      ),
    );
  }
  if (featured === "1") filters.push(eq(vehicles.featured, true));
  if (search) {
    const term = `%${search}%`;
    filters.push(
      or(
        ilike(vehicles.brand, term),
        ilike(vehicles.model, term),
        ilike(vehicles.variant, term),
        ilike(vehicles.bodyType, term),
      )!,
    );
  }
  if (minPrice > 0) filters.push(gte(vehicles.price, String(minPrice)));
  if (maxPrice < Number.MAX_SAFE_INTEGER) filters.push(lte(vehicles.price, String(maxPrice)));

  const where = filters.length ? and(...filters) : undefined;

  const orderBy =
    sort === "price-asc"
      ? asc(vehicles.price)
      : sort === "price-desc"
        ? desc(vehicles.price)
        : sort === "year-desc"
          ? desc(vehicles.year)
          : sort === "power-desc"
            ? desc(vehicles.powerHp)
            : sort === "name-asc"
              ? asc(vehicles.brand)
              : desc(vehicles.featured);

  const rows = await db
    .select()
    .from(vehicles)
    .where(where)
    .orderBy(orderBy);

  return jsonOk(rows);
}

const vehicleSchema = z.object({
  brand: z.string().min(1, "Brand is required").max(60),
  model: z.string().min(1, "Model is required").max(60),
  variant: z.string().min(1, "Variant is required").max(90),
  year: z.coerce.number().int().min(1990).max(2100),
  price: z.coerce.number().positive("Price must be positive"),
  mileage: z.coerce.number().int().min(0).default(0),
  fuelType: z.string().min(1).max(40),
  transmission: z.string().min(1).max(60),
  engine: z.string().min(1).max(90),
  powerHp: z.coerce.number().int().min(0),
  torqueNm: z.coerce.number().int().min(0),
  topSpeedKph: z.coerce.number().int().min(0),
  acceleration: z.coerce.number().min(0),
  bodyType: z.string().min(1).max(40),
  exteriorColor: z.string().min(1).max(60),
  interiorColor: z.string().min(1).max(60),
  imageUrl: z.string().min(1, "Image URL is required"),
  gallery: z.array(z.string()).default([]),
  features: z.array(z.string()).default([]),
  options: z.array(z.string()).default([]),
  stock: z.coerce.number().int().min(0).default(1),
  status: z.enum(["available", "reserved", "sold", "incoming"]).default("available"),
  featured: z.coerce.boolean().default(false),
  description: z.string().min(10, "Description is required").max(4000),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    return jsonError("You do not have permission to add vehicles", 403);
  }

  const parsed = await parseBody(request, vehicleSchema);
  if ("error" in parsed) return jsonError(parsed.error, 400);
  const data = parsed.data;

  const base = slugify(`${data.brand}-${data.model}-${data.variant}-${data.year}`);
  let slug = base;
  let counter = 2;
  while ((await db.select({ id: vehicles.id }).from(vehicles).where(eq(vehicles.slug, slug)).limit(1)).length) {
    slug = `${base}-${counter++}`;
  }

  const [row] = await db
    .insert(vehicles)
    .values({
      ...data,
      slug,
      price: String(data.price),
      acceleration: String(data.acceleration),
    })
    .returning();

  return jsonOk(row, 201);
}
