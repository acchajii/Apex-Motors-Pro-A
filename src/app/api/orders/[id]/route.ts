import { eq } from "drizzle-orm";
import { db } from "@/db";
import { invoices, orders, payments, users, vehicles } from "@/db/schema";
import { getCurrentUser, logActivity } from "@/lib/auth";
import { jsonError, jsonOk, parseBody } from "@/lib/api";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);

  const { id } = await params;
  const orderId = Number(id);

  const rows = await db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      subtotal: orders.subtotal,
      tax: orders.tax,
      taxRate: orders.taxRate,
      discount: orders.discount,
      total: orders.total,
      notes: orders.notes,
      createdAt: orders.createdAt,
      customerId: orders.customerId,
      customerName: users.name,
      customerEmail: users.email,
      customerPhone: users.phone,
      customerCity: users.city,
      customerCountry: users.country,
      vehicleId: orders.vehicleId,
      vehicleBrand: vehicles.brand,
      vehicleModel: vehicles.model,
      vehicleVariant: vehicles.variant,
      vehicleYear: vehicles.year,
      vehicleImage: vehicles.imageUrl,
    })
    .from(orders)
    .leftJoin(users, eq(orders.customerId, users.id))
    .leftJoin(vehicles, eq(orders.vehicleId, vehicles.id))
    .where(eq(orders.id, orderId))
    .limit(1);

  const order = rows[0];
  if (!order) return jsonError("Order not found", 404);
  if (user.role === "customer" && order.customerId !== user.id) {
    return jsonError("You do not have access to this order", 403);
  }

  const invoiceRows = await db
    .select()
    .from(invoices)
    .where(eq(invoices.orderId, orderId))
    .orderBy(invoices.id);

  const paymentRows = await db
    .select()
    .from(payments)
    .where(eq(payments.orderId, orderId))
    .orderBy(payments.id);

  return jsonOk({ order, invoices: invoiceRows, payments: paymentRows });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    return jsonError("You do not have permission to update orders", 403);
  }

  const { id } = await params;
  const parsed = await parseBody(
    request,
    z.object({
      status: z
        .enum(["pending", "confirmed", "processing", "delivered", "cancelled"])
        .optional(),
      staffId: z.coerce.number().int().positive().nullable().optional(),
      notes: z.string().max(1000).optional(),
    }),
  );
  if ("error" in parsed) return jsonError(parsed.error, 400);

  const updates: Record<string, unknown> = {};
  if (parsed.data.status) updates.status = parsed.data.status;
  if (parsed.data.staffId !== undefined) updates.staffId = parsed.data.staffId;
  if (parsed.data.notes !== undefined) updates.notes = parsed.data.notes;

  const [row] = await db
    .update(orders)
    .set(updates)
    .where(eq(orders.id, Number(id)))
    .returning();

  if (!row) return jsonError("Order not found", 404);

  if (parsed.data.status === "delivered") {
    await db.update(vehicles).set({ status: "sold" }).where(eq(vehicles.id, row.vehicleId));
    await db
      .update(invoices)
      .set({ status: "paid" })
      .where(eq(invoices.orderId, row.id));
  }
  if (parsed.data.status === "cancelled") {
    await db
      .update(vehicles)
      .set({ status: "available" })
      .where(eq(vehicles.id, row.vehicleId));
  }

  await logActivity(user.id, "order.updated", "order", `${row.orderNumber}`);
  return jsonOk(row);
}
