import { sql } from "drizzle-orm";
import { db, pool } from "@/db";
import {
  activityLog,
  contactMessages,
  invoices,
  orders,
  payments,
  testDrives,
  users,
  vehicles,
} from "@/db/schema";
import { CATALOG } from "@/lib/catalog";
import { hashPassword } from "@/lib/auth";
import { money } from "@/lib/utils";

const SEED_LOCK_ID = 918273645;

export const DEFAULT_ACCOUNTS = [
  {
    name: "Apex Administrator",
    email: "admin@apexmotors.com",
    password: "admin@123",
    role: "admin" as const,
    phone: "+1 415 555 0100",
    city: "San Francisco",
    country: "USA",
  },
  {
    name: "Marcus Delacroix",
    email: "staff@apexmotors.com",
    password: "staff@123",
    role: "staff" as const,
    phone: "+1 415 555 0142",
    city: "San Francisco",
    country: "USA",
  },
  {
    name: "Elena Vasquez",
    email: "elena@apexmotors.com",
    password: "staff@123",
    role: "staff" as const,
    phone: "+1 415 555 0177",
    city: "Los Angeles",
    country: "USA",
  },
  {
    name: "James Whitmore",
    email: "customer@apexmotors.com",
    password: "customer@123",
    role: "customer" as const,
    phone: "+1 415 555 0199",
    city: "Seattle",
    country: "USA",
  },
  {
    name: "Sophia Laurent",
    email: "sophia@example.com",
    password: "customer@123",
    role: "customer" as const,
    phone: "+44 20 7946 0958",
    city: "London",
    country: "UK",
  },
  {
    name: "Daniel Okonkwo",
    email: "daniel@example.com",
    password: "customer@123",
    role: "customer" as const,
    phone: "+971 4 555 0133",
    city: "Dubai",
    country: "UAE",
  },
];

async function runSeed() {
  await pool.query(`select pg_advisory_lock(${SEED_LOCK_ID})`);
  try {
    const existing = await db.select({ id: users.id }).from(users).limit(1);
    if (existing.length > 0) return;

    /* ---------------------------- users ---------------------------- */
    const passwordHash = await hashPassword("admin@123");
    const staffHash = await hashPassword("staff@123");
    const customerHash = await hashPassword("customer@123");

    const insertedUsers = await db
      .insert(users)
      .values(
        DEFAULT_ACCOUNTS.map((account) => ({
          name: account.name,
          email: account.email,
          passwordHash:
            account.role === "admin"
              ? passwordHash
              : account.role === "staff"
                ? staffHash
                : customerHash,
          role: account.role,
          phone: account.phone,
          city: account.city,
          country: account.country,
          address: `${account.city}, ${account.country}`,
        })),
      )
      .returning({ id: users.id, role: users.role, email: users.email });

    const admin = insertedUsers.find((u) => u.role === "admin")!;
    const staffIds = insertedUsers.filter((u) => u.role === "staff").map((u) => u.id);
    const customerIds = insertedUsers.filter((u) => u.role === "customer").map((u) => u.id);

    /* --------------------------- vehicles -------------------------- */
    const insertedVehicles = await db
      .insert(vehicles)
      .values(
        CATALOG.map((v) => ({
          slug: v.slug,
          brand: v.brand,
          model: v.model,
          variant: v.variant,
          year: v.year,
          price: String(v.price),
          mileage: v.mileage,
          fuelType: v.fuelType,
          transmission: v.transmission,
          engine: v.engine,
          powerHp: v.powerHp,
          torqueNm: v.torqueNm,
          topSpeedKph: v.topSpeedKph,
          acceleration: String(v.acceleration),
          bodyType: v.bodyType,
          exteriorColor: v.exteriorColor,
          interiorColor: v.interiorColor,
          imageUrl: v.imageUrl,
          gallery: v.gallery,
          features: v.features,
          options: v.options,
          stock: v.stock,
          status: v.status,
          featured: v.featured,
          description: v.description,
        })),
      )
      .returning({ id: vehicles.id, slug: vehicles.slug, price: vehicles.price });

    /* ------------------------- test drives ------------------------- */
    const now = Date.now();
    const day = 86_400_000;
    const testDriveRows = [
      {
        customerId: customerIds[0],
        vehicleId: insertedVehicles[0].id,
        staffId: staffIds[0],
        scheduledFor: new Date(now + 2 * day),
        status: "confirmed" as const,
        notes: "Interested in the carbon package and trade-in valuation.",
      },
      {
        customerId: customerIds[1],
        vehicleId: insertedVehicles[2].id,
        staffId: staffIds[1],
        scheduledFor: new Date(now + 4 * day),
        status: "pending" as const,
        notes: "Would like to compare against the SF90.",
      },
      {
        customerId: customerIds[2],
        vehicleId: insertedVehicles[8].id,
        staffId: staffIds[0],
        scheduledFor: new Date(now + 6 * day),
        status: "pending" as const,
        notes: "First time in an electric GT — please cover charging options.",
      },
      {
        customerId: customerIds[0],
        vehicleId: insertedVehicles[6].id,
        staffId: staffIds[1],
        scheduledFor: new Date(now - 5 * day),
        status: "completed" as const,
        notes: "Drive completed — customer requested finance options.",
      },
    ];
    await db.insert(testDrives).values(testDriveRows);

    /* --------------------------- orders ---------------------------- */
    const TAX_RATE = 18;
    type OrderSpec = {
      customerId: number;
      vehicleId: number;
      staffId: number;
      status: "pending" | "confirmed" | "processing" | "delivered" | "cancelled";
      method: "full" | "loan" | "card" | "bank_transfer" | "emi";
      discount: number;
      notes: string;
    };

    const orderSpecs: OrderSpec[] = [
      {
        customerId: customerIds[0],
        vehicleId: insertedVehicles[4].id,
        staffId: staffIds[0],
        status: "delivered" as const,
        method: "loan" as const,
        discount: 2500,
        notes: "Full finance package with trade-in of a 2019 M3.",
      },
      {
        customerId: customerIds[1],
        vehicleId: insertedVehicles[10].id,
        staffId: staffIds[1],
        status: "confirmed" as const,
        method: "emi" as const,
        discount: 0,
        notes: "Awaiting final finance paperwork.",
      },
      {
        customerId: customerIds[2],
        vehicleId: insertedVehicles[14].id,
        staffId: staffIds[0],
        status: "processing" as const,
        method: "bank_transfer" as const,
        discount: 1500,
        notes: "Bank transfer scheduled, reference pending.",
      },
    ];

    const insertedOrders = [];
    for (const [index, spec] of orderSpecs.entries()) {
      const vehicle = insertedVehicles.find(
        (v) => v.id === spec.vehicleId,
      )!;
      const price = Number(vehicle.price);
      const subtotal = money(price - spec.discount);
      const tax = money((subtotal * TAX_RATE) / 100);
      const total = money(subtotal + tax);
      const [order] = await db
        .insert(orders)
        .values({
          orderNumber: `APX-${String(1001 + index)}`,
          customerId: spec.customerId,
          vehicleId: spec.vehicleId,
          staffId: spec.staffId,
          quantity: 1,
          subtotal: String(subtotal),
          taxRate: String(TAX_RATE),
          tax: String(tax),
          discount: String(spec.discount),
          total: String(total),
          status: spec.status,
          notes: spec.notes,
          createdAt: new Date(now - (10 - index * 3) * day),
        })
        .returning();
      insertedOrders.push({ order, price, spec });
    }

    /* -------------------------- payments --------------------------- */
    await db.insert(payments).values(
      insertedOrders.map(({ order, price, spec }, index) => {
        const paid =
          spec.status === "delivered" ||
          spec.status === "confirmed" ||
          spec.method === "emi";
        const amount = paid ? money(Number(order.total)) : money(Number(order.total) * 0.25);
        return {
          orderId: order.id,
          customerId: spec.customerId,
          amount: String(amount),
          method: spec.method,
          reference: `TXN-${Math.random().toString(36).toUpperCase().slice(2, 10)}`,
          status: paid ? ("paid" as const) : ("pending" as const),
          paidAt: paid ? new Date(now - (9 - index * 3) * day) : null,
          createdAt: new Date(now - (9 - index * 3) * day),
        };
      }),
    );

    /* -------------------------- invoices --------------------------- */
    for (const { order, price, spec } of insertedOrders) {
      const subtotal = Number(order.subtotal);
      const tax = Number(order.tax);
      const total = Number(order.total);
      const paid = spec.status === "delivered";
      await db.insert(invoices).values({
        invoiceNumber: `INV-${String(2024001 + order.id)}`,
        orderId: order.id,
        customerId: spec.customerId,
        issuedTo: "Customer",
        items: [
          {
            description: `Vehicle — configuration as commissioned (${spec.method.toUpperCase()})`,
            quantity: 1,
            unitPrice: subtotal,
            total: subtotal,
          },
          {
            description: "Registration, documentation & delivery preparation",
            quantity: 1,
            unitPrice: 0,
            total: 0,
          },
        ],
        subtotal: String(subtotal),
        taxRate: String(TAX_RATE),
        tax: String(tax),
        discount: String(order.discount),
        total: String(total),
        status: paid ? ("paid" as const) : ("issued" as const),
        notes: "Thank you for choosing Apex Motors. This bill is valid without a physical signature.",
        issuedAt: new Date(now - (9 - order.id) * day),
        dueAt: new Date(now + 21 * day),
      });
    }

    /* --------------------- messages & activity --------------------- */
    await db.insert(contactMessages).values([
      {
        name: "Alexander Reid",
        email: "alex@example.com",
        phone: "+1 212 555 0144",
        subject: "Trade-in valuation for 2021 GT-R",
        message:
          "Hi, I would like a trade-in valuation for my 2021 Nissan GT-R and a quote on a Porsche 911 GT3.",
        handled: false,
      },
      {
        name: "Yuki Tanaka",
        email: "yuki@example.com",
        phone: "+81 3 5555 0190",
        subject: "International shipping to Japan",
        message: "Do you export to Japan, and what would the landed cost be for an Aventador?",
        handled: true,
      },
    ]);

    await db.insert(activityLog).values([
      {
        userId: admin.id,
        action: "system.seeded",
        entity: "system",
        detail: `Initialised Apex Motors with ${CATALOG.length} vehicles and ${insertedUsers.length} accounts.`,
      },
    ]);
  } finally {
    await pool.query(`select pg_advisory_unlock(${SEED_LOCK_ID})`);
  }
}

let seedPromise: Promise<void> | null = null;

/** Idempotently bootstraps demo data. Safe to call from any server entry point. */
export function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

export async function resetSeed() {
  await db.execute(sql`truncate table activity_log, contact_messages, invoices, payments, orders, test_drives, sessions, vehicles, users restart identity cascade`);
  seedPromise = null;
  await ensureSeeded();
}
