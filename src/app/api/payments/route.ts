import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { invoices, orders, payments, users } from "@/db/schema";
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
      id: payments.id,
      amount: payments.amount,
      method: payments.method,
      reference: payments.reference,
      status: payments.status,
      paidAt: payments.paidAt,
      createdAt: payments.createdAt,
      orderId: payments.orderId,
      orderNumber: orders.orderNumber,
      customerId: payments.customerId,
      customerName: users.name,
    })
    .from(payments)
    .leftJoin(orders, eq(payments.orderId, orders.id))
    .leftJoin(users, eq(payments.customerId, users.id))
    .orderBy(desc(payments.createdAt));

  const filtered =
    user.role === "customer" ? rows.filter((r) => r.customerId === user.id) : rows;
  return jsonOk(filtered);
}

const schema = z.object({
  orderId: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive("Amount must be greater than zero"),
  method: z.enum(["full", "loan", "card", "bank_transfer", "emi"]),
  reference: z.string().max(120).optional().or(z.literal("")),
  status: z.enum(["pending", "paid", "failed", "refunded"]).default("paid"),
});

export async function POST(request: Request) {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return jsonError(parsed.error, 400);
  const data = parsed.data;

  const orderRows = await db
    .select()
    .from(orders)
    .where(eq(orders.id, data.orderId))
    .limit(1);
  const order = orderRows[0];
  if (!order) return jsonError("Order not found", 404);
  if (user.role === "customer" && order.customerId !== user.id) {
    return jsonError("You do not have access to this order", 403);
  }

  const [payment] = await db
    .insert(payments)
    .values({
      orderId: order.id,
      customerId: order.customerId,
      amount: String(money(data.amount)),
      method: data.method,
      reference: data.reference || serialCode("PAY"),
      status: data.status,
      paidAt: data.status === "paid" ? new Date() : null,
    })
    .returning();

  if (data.status === "paid") {
    const paidRows = await db
      .select({ amount: payments.amount })
      .from(payments)
      .where(eq(payments.orderId, order.id));
    const totalPaid = paidRows.reduce((sum, p) => sum + Number(p.amount), 0);
    if (totalPaid >= Number(order.total) - 0.01) {
      await db
        .update(invoices)
        .set({ status: "paid" })
        .where(eq(invoices.orderId, order.id));
      await db
        .update(orders)
        .set({ status: "processing" })
        .where(eq(orders.id, order.id));
    }
  }

  await logActivity(
    user.id,
    "payment.recorded",
    "payment",
    `${order.orderNumber} — ${data.method}`,
  );

  return jsonOk(payment, 201);
}
