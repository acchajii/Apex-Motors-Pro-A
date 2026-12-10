import { count, desc, eq, sum } from "drizzle-orm";
import { db } from "@/db";
import {
  contactMessages,
  invoices,
  orders,
  payments,
  testDrives,
  users,
  vehicles,
} from "@/db/schema";

/**
 * Helper kept outside of components so the React purity lint rules do not
 * flag `Date.now()` usage during render.
 */
export function isFutureDate(value: Date | string) {
  return new Date(value).getTime() > Date.now();
}

export async function getInventory() {
  return db
    .select()
    .from(vehicles)
    .orderBy(desc(vehicles.createdAt), desc(vehicles.featured));
}

export async function getDrives() {
  return db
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
      vehicleBrand: vehicles.brand,
      vehicleVariant: vehicles.variant,
      vehicleImage: vehicles.imageUrl,
    })
    .from(testDrives)
    .leftJoin(users, eq(testDrives.customerId, users.id))
    .leftJoin(vehicles, eq(testDrives.vehicleId, vehicles.id))
    .orderBy(desc(testDrives.scheduledFor));
}

export async function getOrders() {
  return db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      subtotal: orders.subtotal,
      tax: orders.tax,
      discount: orders.discount,
      total: orders.total,
      notes: orders.notes,
      createdAt: orders.createdAt,
      customerId: orders.customerId,
      customerName: users.name,
      customerEmail: users.email,
      vehicleId: orders.vehicleId,
      vehicleBrand: vehicles.brand,
      vehicleVariant: vehicles.variant,
      vehicleImage: vehicles.imageUrl,
    })
    .from(orders)
    .leftJoin(users, eq(orders.customerId, users.id))
    .leftJoin(vehicles, eq(orders.vehicleId, vehicles.id))
    .orderBy(desc(orders.createdAt));
}

export async function getInvoices() {
  return db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      subtotal: invoices.subtotal,
      tax: invoices.tax,
      discount: invoices.discount,
      total: invoices.total,
      status: invoices.status,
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
    .leftJoin(vehicles, eq(orders.vehicleId, vehicles.id))
    .orderBy(desc(invoices.issuedAt));
}

export async function getCustomers() {
  const customerRows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      city: users.city,
      country: users.country,
      createdAt: users.createdAt,
      isActive: users.isActive,
    })
    .from(users)
    .where(eq(users.role, "customer"))
    .orderBy(desc(users.createdAt));

  const orderRows = await db
    .select({
      customerId: orders.customerId,
      total: orders.total,
      status: orders.status,
    })
    .from(orders);

  const driveRows = await db
    .select({ customerId: testDrives.customerId })
    .from(testDrives);

  return customerRows.map((customer) => {
    const customerOrders = orderRows.filter(
      (o) => o.customerId === customer.id,
    );
    return {
      ...customer,
      orders: customerOrders.length,
      lifetimeValue: customerOrders
        .filter((o) => o.status !== "cancelled")
        .reduce((sum, o) => sum + Number(o.total), 0),
      testDrives: driveRows.filter((d) => d.customerId === customer.id).length,
    };
  });
}

export async function getUsers() {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      phone: users.phone,
      city: users.city,
      country: users.country,
      isActive: users.isActive,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt));
}

export async function getMessages() {
  return db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt));
}

export async function getStats() {
  const [vehicleStats] = await db
    .select({ total: count(vehicles.id), value: sum(vehicles.price) })
    .from(vehicles);

  const inventory = await db
    .select({ id: vehicles.id, status: vehicles.status })
    .from(vehicles);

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

  const orderRows = await db.select({ status: orders.status }).from(orders);
  const orderCounts = orderRows.reduce<Record<string, number>>((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1;
    return acc;
  }, {});

  const paidPayments = await db
    .select({ amount: payments.amount, paidAt: payments.paidAt })
    .from(payments)
    .where(eq(payments.status, "paid"))
    .orderBy(desc(payments.paidAt));

  const revenue = paidPayments.reduce((sum, p) => sum + Number(p.amount), 0);

  const driveRows = await db.select({ status: testDrives.status }).from(testDrives);
  const driveCounts = driveRows.reduce<Record<string, number>>((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1;
    return acc;
  }, {});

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
    const value = paidPayments.reduce((sum, p) => {
      if (!p.paidAt) return sum;
      const d = new Date(p.paidAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return key === month.key ? sum + Number(p.amount) : sum;
    }, 0);
    return { month: month.label, value: Math.round(value) };
  });

  const brandRows = await db
    .select({
      brand: vehicles.brand,
      count: count(vehicles.id),
      value: sum(vehicles.price),
    })
    .from(vehicles)
    .groupBy(vehicles.brand)
    .orderBy(desc(count(vehicles.id)));

  const [messageStats] = await db
    .select({ total: count(contactMessages.id) })
    .from(contactMessages);

  const [invoiceStats] = await db
    .select({ total: count(invoices.id), value: sum(invoices.total) })
    .from(invoices);

  return {
    vehicles: {
      total: Number(vehicleStats?.total ?? 0),
      available: inventory.filter((v) => v.status === "available").length,
      reserved: inventory.filter((v) => v.status === "reserved").length,
      sold: inventory.filter((v) => v.status === "sold").length,
      incoming: inventory.filter((v) => v.status === "incoming").length,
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
    messages: Number(messageStats?.total ?? 0),
    monthlyRevenue,
    brandBreakdown: brandRows.map((row) => ({
      brand: row.brand,
      count: Number(row.count),
      value: Math.round(Number(row.value ?? 0)),
    })),
  };
}
