import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/* ------------------------------------------------------------------ *
 * Enums
 * ------------------------------------------------------------------ */

export const userRole = pgEnum("user_role", ["admin", "staff", "customer"]);
export const vehicleStatus = pgEnum("vehicle_status", [
  "available",
  "reserved",
  "sold",
  "incoming",
]);
export const testDriveStatus = pgEnum("test_drive_status", [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
]);
export const orderStatus = pgEnum("order_status", [
  "pending",
  "confirmed",
  "processing",
  "delivered",
  "cancelled",
]);
export const paymentMethod = pgEnum("payment_method", [
  "full",
  "loan",
  "card",
  "bank_transfer",
  "emi",
]);
export const paymentStatus = pgEnum("payment_status", [
  "pending",
  "paid",
  "failed",
  "refunded",
]);
export const invoiceStatus = pgEnum("invoice_status", [
  "issued",
  "paid",
  "overdue",
  "void",
]);

/* ------------------------------------------------------------------ *
 * Users & sessions
 * ------------------------------------------------------------------ */

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: userRole("role").notNull().default("customer"),
    phone: text("phone"),
    address: text("address"),
    city: text("city"),
    country: text("country"),
    avatarUrl: text("avatar_url"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("users_email_idx").on(t.email),
    index("users_role_idx").on(t.role),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: text("token").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [uniqueIndex("sessions_token_idx").on(t.token)],
);

/* ------------------------------------------------------------------ *
 * Inventory
 * ------------------------------------------------------------------ */

export const vehicles = pgTable(
  "vehicles",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    brand: text("brand").notNull(),
    model: text("model").notNull(),
    variant: text("variant").notNull(),
    year: integer("year").notNull(),
    price: numeric("price", { precision: 12, scale: 2 }).notNull(),
    mileage: integer("mileage").notNull().default(0),
    fuelType: text("fuel_type").notNull(),
    transmission: text("transmission").notNull(),
    engine: text("engine").notNull(),
    powerHp: integer("power_hp").notNull(),
    torqueNm: integer("torque_nm").notNull(),
    topSpeedKph: integer("top_speed_kph").notNull(),
    acceleration: numeric("acceleration", { precision: 4, scale: 2 }).notNull(),
    bodyType: text("body_type").notNull(),
    exteriorColor: text("exterior_color").notNull(),
    interiorColor: text("interior_color").notNull(),
    imageUrl: text("image_url").notNull(),
    gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
    features: jsonb("features").$type<string[]>().notNull().default([]),
    options: jsonb("options").$type<string[]>().notNull().default([]),
    stock: integer("stock").notNull().default(1),
    status: vehicleStatus("status").notNull().default("available"),
    featured: boolean("featured").notNull().default(false),
    description: text("description").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("vehicles_slug_idx").on(t.slug),
    index("vehicles_brand_idx").on(t.brand),
    index("vehicles_status_idx").on(t.status),
    index("vehicles_featured_idx").on(t.featured),
  ],
);

/* ------------------------------------------------------------------ *
 * Test drives
 * ------------------------------------------------------------------ */

export const testDrives = pgTable(
  "test_drives",
  {
    id: serial("id").primaryKey(),
    customerId: integer("customer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    vehicleId: integer("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    staffId: integer("staff_id").references(() => users.id, { onDelete: "set null" }),
    scheduledFor: timestamp("scheduled_for", { withTimezone: true }).notNull(),
    status: testDriveStatus("status").notNull().default("pending"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("test_drives_customer_idx").on(t.customerId),
    index("test_drives_vehicle_idx").on(t.vehicleId),
    index("test_drives_status_idx").on(t.status),
  ],
);

/* ------------------------------------------------------------------ *
 * Orders, payments, invoices
 * ------------------------------------------------------------------ */

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    orderNumber: text("order_number").notNull(),
    customerId: integer("customer_id")
      .notNull()
      .references(() => users.id),
    vehicleId: integer("vehicle_id")
      .notNull()
      .references(() => vehicles.id),
    staffId: integer("staff_id").references(() => users.id),
    quantity: integer("quantity").notNull().default(1),
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
    taxRate: numeric("tax_rate", { precision: 5, scale: 2 }).notNull().default("18"),
    tax: numeric("tax", { precision: 12, scale: 2 }).notNull(),
    discount: numeric("discount", { precision: 12, scale: 2 }).notNull().default("0"),
    total: numeric("total", { precision: 12, scale: 2 }).notNull(),
    status: orderStatus("status").notNull().default("pending"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("orders_number_idx").on(t.orderNumber),
    index("orders_customer_idx").on(t.customerId),
    index("orders_status_idx").on(t.status),
  ],
);

export const payments = pgTable(
  "payments",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    customerId: integer("customer_id")
      .notNull()
      .references(() => users.id),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    method: paymentMethod("method").notNull(),
    reference: text("reference").notNull(),
    status: paymentStatus("status").notNull().default("pending"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("payments_order_idx").on(t.orderId)],
);

export const invoices = pgTable(
  "invoices",
  {
    id: serial("id").primaryKey(),
    invoiceNumber: text("invoice_number").notNull(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    customerId: integer("customer_id")
      .notNull()
      .references(() => users.id),
    issuedTo: text("issued_to").notNull(),
    items: jsonb("items")
      .$type<
        Array<{
          description: string;
          quantity: number;
          unitPrice: number;
          total: number;
        }>
      >()
      .notNull()
      .default([]),
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
    taxRate: numeric("tax_rate", { precision: 5, scale: 2 }).notNull().default("18"),
    tax: numeric("tax", { precision: 12, scale: 2 }).notNull(),
    discount: numeric("discount", { precision: 12, scale: 2 }).notNull().default("0"),
    total: numeric("total", { precision: 12, scale: 2 }).notNull(),
    status: invoiceStatus("status").notNull().default("issued"),
    notes: text("notes"),
    issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
    dueAt: timestamp("due_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("invoices_number_idx").on(t.invoiceNumber),
    index("invoices_order_idx").on(t.orderId),
    index("invoices_customer_idx").on(t.customerId),
  ],
);

/* ------------------------------------------------------------------ *
 * CRM / misc
 * ------------------------------------------------------------------ */

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    subject: text("subject").notNull(),
    message: text("message").notNull(),
    handled: boolean("handled").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("contact_created_idx").on(t.createdAt)],
);

export const activityLog = pgTable(
  "activity_log",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    detail: text("detail"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("activity_created_idx").on(t.createdAt)],
);

export type User = typeof users.$inferSelect;
export type Vehicle = typeof vehicles.$inferSelect;
export type TestDrive = typeof testDrives.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type UserRole = (typeof userRole.enumValues)[number];
