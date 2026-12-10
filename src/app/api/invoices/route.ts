import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { invoices, orders, users, vehicles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);

  const rows = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      subtotal: invoices.subtotal,
      tax: invoices.tax,
      taxRate: invoices.taxRate,
      discount: invoices.discount,
      total: invoices.total,
      status: invoices.status,
      notes: invoices.notes,
      issuedAt: invoices.issuedAt,
      dueAt: invoices.dueAt,
      orderId: invoices.orderId,
      orderNumber: orders.orderNumber,
      customerId: invoices.customerId,
      customerName: users.name,
      customerEmail: users.email,
      vehicleBrand: vehicles.brand,
      vehicleVariant: vehicles.variant,
    })
    .from(invoices)
    .leftJoin(orders, eq(invoices.orderId, orders.id))
    .leftJoin(users, eq(invoices.customerId, users.id))
    .leftJoin(vehicles, eq(invoices.orderId, orders.id))
    .orderBy(desc(invoices.issuedAt));

  const filtered =
    user.role === "customer" ? rows.filter((r) => r.customerId === user.id) : rows;
  return jsonOk(filtered);
}
