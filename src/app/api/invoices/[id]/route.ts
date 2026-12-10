import { eq } from "drizzle-orm";
import { db } from "@/db";
import { invoices, orders, users, vehicles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);

  const { id } = await params;
  const rows = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      items: invoices.items,
      subtotal: invoices.subtotal,
      tax: invoices.tax,
      taxRate: invoices.taxRate,
      discount: invoices.discount,
      total: invoices.total,
      status: invoices.status,
      notes: invoices.notes,
      issuedAt: invoices.issuedAt,
      dueAt: invoices.dueAt,
      issuedTo: invoices.issuedTo,
      orderId: invoices.orderId,
      orderNumber: orders.orderNumber,
      customerId: invoices.customerId,
      customerName: users.name,
      customerEmail: users.email,
      customerPhone: users.phone,
      customerAddress: users.address,
      customerCity: users.city,
      customerCountry: users.country,
      vehicleBrand: vehicles.brand,
      vehicleModel: vehicles.model,
      vehicleVariant: vehicles.variant,
      vehicleYear: vehicles.year,
      vehicleImage: vehicles.imageUrl,
    })
    .from(invoices)
    .leftJoin(orders, eq(invoices.orderId, orders.id))
    .leftJoin(users, eq(invoices.customerId, users.id))
    .leftJoin(vehicles, eq(invoices.orderId, orders.id))
    .where(eq(invoices.id, Number(id)))
    .limit(1);

  const invoice = rows[0];
  if (!invoice) return jsonError("Invoice not found", 404);
  if (user.role === "customer" && invoice.customerId !== user.id) {
    return jsonError("You do not have access to this invoice", 403);
  }

  return jsonOk(invoice);
}
