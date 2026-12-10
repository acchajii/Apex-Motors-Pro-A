import { count, desc, eq, sum } from "drizzle-orm";
import { db } from "@/db";
import {
  invoices,
  orders,
  payments,
  testDrives,
  users,
  vehicles,
} from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    return jsonError("You do not have permission to view statistics", 403);
  }

  const [vehicleStats] = await db
    .select({
      total: count(vehicles.id),
      value: sum(vehicles.price),
    })
    .from(vehicles);

  const available = await db
    .select({ id: vehicles.id })
    .from(vehicles)
    .where(eq(vehicles.status, "available"));

  const reserved = await db
    .select({ id: vehicles.id })
    .from(vehicles)
    .where(eq(vehicles.status, "reserved"));

  const sold = await db
    .select({ id: vehicles.id })
    .from(vehicles)
    .where(eq(vehicles.status, "sold"));

  const [customerCount] = await db
    .select({ value: count(users.id) })
    .from(users)
    .where(eq(users.role, "customer"));
  const [staffCount] = await db
    .select({ value: count(users.id) })
    .from(users)
    .where(eq(users.role, "staff"));

  const [orderStats] = await db
    .select({ total: count(orders.id), value: sum(orders.total) })
    .from(orders);

  const paidPayments = await db
    .select({ amount: payments.amount, paidAt: payments.paidAt })
    .from(payments)
    .where(eq(payments.status, "paid"))
    .orderBy(desc(payments.paidAt));

  const revenue = paidPayments.reduce((total, p) => total + Number(p.amount), 0);

  const testDriveRows = await db
    .select({ status: testDrives.status })
    .from(testDrives);

  const driveCounts = testDriveRows.reduce<Record<string, number>>((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1;
    return acc;
  }, {});

  /* ------------------------------ monthly ------------------------------ */
  const months: { key: string; label: string }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleDateString("en-US", { month: "short" }),
    });
  }

  const monthlyRevenue = months.map((month) => {
    const value = paidPayments.reduce((total, p) => {
      if (!p.paidAt) return total;
      const d = new Date(p.paidAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return key === month.key ? total + Number(p.amount) : total;
    }, 0);
    return { month: month.label, value: Math.round(value) };
  });

  /* --------------------------- brand breakdown ------------------------ */
  const brandRows = await db
    .select({
      brand: vehicles.brand,
      count: count(vehicles.id),
      value: sum(vehicles.price),
    })
    .from(vehicles)
    .groupBy(vehicles.brand)
    .orderBy(desc(count(vehicles.id)));

  const brandBreakdown = brandRows.map((row) => ({
    brand: row.brand,
    count: Number(row.count),
    value: Math.round(Number(row.value ?? 0)),
  }));

  /* ----------------------------- order status ------------------------- */
  const orderRows = await db.select({ status: orders.status }).from(orders);
  const orderCounts = orderRows.reduce<Record<string, number>>((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1;
    return acc;
  }, {});

  const [invoiceStats] = await db
    .select({
      total: count(invoices.id),
      value: sum(invoices.total),
    })
    .from(invoices);

  return jsonOk({
    vehicles: {
      total: Number(vehicleStats?.total ?? 0),
      available: available.length,
      reserved: reserved.length,
      sold: sold.length,
      inventoryValue: Math.round(Number(vehicleStats?.value ?? 0)),
    },
    people: {
      customers: Number(customerCount?.value ?? 0),
      staff: Number(staffCount?.value ?? 0),
    },
    orders: {
      total: Number(orderStats?.total ?? 0),
      value: Math.round(Number(orderStats?.value ?? 0)),
      breakdown: orderCounts,
    },
    revenue: Math.round(revenue),
    invoices: {
      total: Number(invoiceStats?.total ?? 0),
      value: Math.round(Number(invoiceStats?.value ?? 0)),
    },
    testDrives: driveCounts,
    monthlyRevenue,
    brandBreakdown,
  });
}
