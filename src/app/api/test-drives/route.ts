import { and, asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { testDrives, users, vehicles } from "@/db/schema";
import { getCurrentUser, logActivity } from "@/lib/auth";
import { jsonError, jsonOk, parseBody } from "@/lib/api";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const user = await getCurrentUser();

  const rows = await db
    .select({
      id: testDrives.id,
      scheduledFor: testDrives.scheduledFor,
      status: testDrives.status,
      notes: testDrives.notes,
      createdAt: testDrives.createdAt,
      customerId: testDrives.customerId,
      customerName: users.name,
      customerEmail: users.email,
      customerPhone: users.phone,
      vehicleId: testDrives.vehicleId,
      vehicleBrand: vehicles.brand,
      vehicleModel: vehicles.model,
      vehicleVariant: vehicles.variant,
      vehicleImage: vehicles.imageUrl,
    })
    .from(testDrives)
    .leftJoin(users, eq(testDrives.customerId, users.id))
    .leftJoin(vehicles, eq(testDrives.vehicleId, vehicles.id))
    .orderBy(desc(testDrives.scheduledFor));

  if (!user) return jsonOk([]);
  const filtered =
    user.role === "customer" ? rows.filter((r) => r.customerId === user.id) : rows;
  return jsonOk(filtered);
}

const schema = z.object({
  vehicleId: z.coerce.number().int().positive("Choose a vehicle"),
  scheduledFor: z.string().min(4, "Choose a date and time"),
  notes: z.string().max(1000).optional().or(z.literal("")),
});

export async function POST(request: Request) {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in to book a test drive", 401);

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return jsonError(parsed.error, 400);

  const scheduled = new Date(parsed.data.scheduledFor);
  if (Number.isNaN(scheduled.getTime())) {
    return jsonError("Invalid date and time", 400);
  }
  if (scheduled.getTime() < Date.now() - 60_000) {
    return jsonError("Please choose a future date and time", 400);
  }

  const vehicleRows = await db
    .select({ id: vehicles.id })
    .from(vehicles)
    .where(eq(vehicles.id, parsed.data.vehicleId))
    .limit(1);
  if (!vehicleRows[0]) return jsonError("That vehicle is no longer available", 404);

  const staffRows = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "staff"))
    .limit(1);

  const [row] = await db
    .insert(testDrives)
    .values({
      customerId: user.id,
      vehicleId: parsed.data.vehicleId,
      staffId: staffRows[0]?.id ?? null,
      scheduledFor: scheduled,
      notes: parsed.data.notes || null,
      status: "pending",
    })
    .returning();

  await logActivity(user.id, "testdrive.booked", "test_drive", `Vehicle #${parsed.data.vehicleId}`);
  return jsonOk(row, 201);
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    return jsonError("You do not have permission to update test drives", 403);
  }

  const parsed = await parseBody(
    request,
    z.object({
      id: z.coerce.number().int().positive(),
      status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
      staffId: z.coerce.number().int().positive().nullable().optional(),
    }),
  );
  if ("error" in parsed) return jsonError(parsed.error, 400);

  const updates: Record<string, unknown> = { status: parsed.data.status };
  if (parsed.data.staffId !== undefined) updates.staffId = parsed.data.staffId;

  const [row] = await db
    .update(testDrives)
    .set(updates)
    .where(eq(testDrives.id, parsed.data.id))
    .returning();

  if (!row) return jsonError("Test drive not found", 404);
  await logActivity(user.id, "testdrive.updated", "test_drive", `Status: ${parsed.data.status}`);
  return jsonOk(row);
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isFinite(id)) return jsonError("Invalid test drive id", 400);

  const rows = await db.select().from(testDrives).where(eq(testDrives.id, id)).limit(1);
  const row = rows[0];
  if (!row) return jsonError("Test drive not found", 404);
  if (row.customerId !== user.id && user.role === "customer") {
    return jsonError("You can only cancel your own bookings", 403);
  }
  if (user.role === "customer" && row.status === "completed") {
    return jsonError("Completed test drives cannot be cancelled", 400);
  }

  const [updated] = await db
    .update(testDrives)
    .set({ status: "cancelled" })
    .where(eq(testDrives.id, id))
    .returning();

  return jsonOk(updated);
}

export { and };
