import { eq } from "drizzle-orm";
import { db } from "@/db";
import { vehicles } from "@/db/schema";
import { getCurrentUser, logActivity } from "@/lib/auth";
import { jsonError, jsonOk, parseBody } from "@/lib/api";
import { z } from "zod";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  brand: z.string().min(1).max(60).optional(),
  model: z.string().min(1).max(60).optional(),
  variant: z.string().min(1).max(90).optional(),
  year: z.coerce.number().int().min(1990).max(2100).optional(),
  price: z.coerce.number().positive().optional(),
  mileage: z.coerce.number().int().min(0).optional(),
  fuelType: z.string().min(1).max(40).optional(),
  transmission: z.string().min(1).max(60).optional(),
  engine: z.string().min(1).max(90).optional(),
  powerHp: z.coerce.number().int().min(0).optional(),
  torqueNm: z.coerce.number().int().min(0).optional(),
  topSpeedKph: z.coerce.number().int().min(0).optional(),
  acceleration: z.coerce.number().min(0).optional(),
  bodyType: z.string().min(1).max(40).optional(),
  exteriorColor: z.string().min(1).max(60).optional(),
  interiorColor: z.string().min(1).max(60).optional(),
  imageUrl: z.string().min(1).optional(),
  gallery: z.array(z.string()).optional(),
  features: z.array(z.string()).optional(),
  options: z.array(z.string()).optional(),
  stock: z.coerce.number().int().min(0).optional(),
  status: z.enum(["available", "reserved", "sold", "incoming"]).optional(),
  featured: z.coerce.boolean().optional(),
  description: z.string().min(10).max(4000).optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const rows = await db.select().from(vehicles).where(eq(vehicles.id, Number(id))).limit(1);
  if (!rows[0]) return jsonError("Vehicle not found", 404);
  return jsonOk(rows[0]);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    return jsonError("You do not have permission to edit vehicles", 403);
  }

  const { id } = await params;
  const parsed = await parseBody(request, patchSchema);
  if ("error" in parsed) return jsonError(parsed.error, 400);

  const data = { ...parsed.data } as Record<string, unknown>;
  if (data.price !== undefined) data.price = String(data.price);
  if (data.acceleration !== undefined) data.acceleration = String(data.acceleration);

  const [row] = await db
    .update(vehicles)
    .set(data)
    .where(eq(vehicles.id, Number(id)))
    .returning();

  if (!row) return jsonError("Vehicle not found", 404);
  await logActivity(user.id, "vehicle.updated", "vehicle", `${row.brand} ${row.variant}`);
  return jsonOk(row);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return jsonError("Only administrators can remove vehicles", 403);
  }

  const { id } = await params;
  const [row] = await db
    .delete(vehicles)
    .where(eq(vehicles.id, Number(id)))
    .returning();

  if (!row) return jsonError("Vehicle not found", 404);
  await logActivity(user.id, "vehicle.deleted", "vehicle", `${row.brand} ${row.variant}`);
  return jsonOk({ deleted: true, id: row.id });
}
