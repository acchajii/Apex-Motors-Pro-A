import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { invoices, orders, payments, users, vehicles } from "@/db/schema";
import { getCurrentUser, logActivity } from "@/lib/auth";
import { jsonError, jsonOk, parseBody } from "@/lib/api";
import { ensureSeeded } from "@/lib/seed";
import { money, serialCode } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);

  const rows = await db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      subtotal: orders.subtotal,
      tax: orders.tax,
      discount: orders.discount,
      total: orders.total,
      taxRate: orders.taxRate,
      notes: orders.notes,
      createdAt: orders.createdAt,
      customerId: orders.customerId,
      customerName: users.name,
      customerEmail: users.email,
      vehicleId: orders.vehicleId,
      vehicleBrand: vehicles.brand,
      vehicleModel: vehicles.model,
      vehicleVariant: vehicles.variant,
      vehicleImage: vehicles.imageUrl,
    })
    .from(orders)
    .leftJoin(users, eq(orders.customerId, users.id))
    .leftJoin(vehicles, eq(orders.vehicleId, vehicles.id))
    .orderBy(desc(orders.createdAt));

  const filtered =
    user.role === "customer" ? rows.filter((r) => r.customerId === user.id) : rows;
  return jsonOk(filtered);
}

const schema = z.object({
  vehicleId: z.coerce.number().int().positive("Choose a vehicle"),
  method: z.enum(["full", "loan", "card", "bank_transfer", "emi"]),
  deposit: z.coerce.number().min(0, "Deposit cannot be negative").default(0),
  taxRate: z.coerce.number().min(0).max(100).default(18),
  discount: z.coerce.number().min(0).default(0),
  notes: z.string().max(1000).optional().or(z.literal("")),
});

export async function POST(request: Request) {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in to reserve a vehicle", 401);

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return jsonError(parsed.error, 400);
  const data = parsed.data;

  const vehicleRows = await db
    .select()
    .from(vehicles)
    .where(eq(vehicles.id, data.vehicleId))
    .limit(1);
  const vehicle = vehicleRows[0];
  if (!vehicle) return jsonError("That vehicle is no longer listed", 404);
  if (vehicle.status === "sold") return jsonError("That vehicle has already been sold", 400);

  const price = Number(vehicle.price);
  const discount = Math.min(data.discount, price);
  const subtotal = money(price - discount);
  const tax = money((subtotal * data.taxRate) / 100);
  const total = money(subtotal + tax);

  const [order] = await db
    .insert(orders)
    .values({
      orderNumber: serialCode("APX"),
      customerId: user.id,
      vehicleId: vehicle.id,
      staffId: null,
      quantity: 1,
      subtotal: String(subtotal),
      taxRate: String(data.taxRate),
      tax: String(tax),
      discount: String(discount),
      total: String(total),
      status: "pending",
      notes: data.notes || null,
    })
    .returning();

  const [invoice] = await db
    .insert(invoices)
    .values({
      invoiceNumber: serialCode("INV"),
      orderId: order.id,
      customerId: user.id,
      issuedTo: user.name,
      items: [
        {
          description: `${vehicle.brand} ${vehicle.variant} (${vehicle.year})`,
          quantity: 1,
          unitPrice: subtotal,
          total: subtotal,
        },
        {
          description: "Apex preparation, documentation & delivery",
          quantity: 1,
          unitPrice: 0,
          total: 0,
        },
      ],
      subtotal: String(subtotal),
      taxRate: String(data.taxRate),
      tax: String(tax),
      discount: String(discount),
      total: String(total),
      status: "issued",
      notes: "Payment plan agreed at reservation. Final invoice on vehicle delivery.",
      dueAt: new Date(Date.now() + 21 * 86_400_000),
    })
    .returning();

  let payment = null;
  if (data.deposit > 0) {
    const [row] = await db
      .insert(payments)
      .values({
        orderId: order.id,
        customerId: user.id,
        amount: String(money(Math.min(data.deposit, total))),
        method: data.method,
        reference: serialCode("PAY"),
        status: data.method === "full" ? "paid" : "pending",
        paidAt: data.method === "full" ? new Date() : null,
      })
      .returning();
    payment = row;
  }

  await db
    .update(vehicles)
    .set({ status: "reserved" })
    .where(eq(vehicles.id, vehicle.id));

  await logActivity(
    user.id,
    "order.created",
    "order",
    `${order.orderNumber} — ${vehicle.brand} ${vehicle.variant}`,
  );

  return jsonOk({ order, invoice, payment }, 201);
}
