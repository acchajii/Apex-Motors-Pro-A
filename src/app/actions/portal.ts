"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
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
import { getCurrentUser, hashPassword, logActivity } from "@/lib/auth";
import { slugify } from "@/lib/utils";

function str(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function num(form: FormData, key: string, fallback = 0) {
  const value = Number(form.get(key));
  return Number.isFinite(value) ? value : fallback;
}

function list(form: FormData, key: string) {
  const raw = str(form, key);
  if (!raw) return [];
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

/* ------------------------------------------------------------------ *
 * Customer actions
 * ------------------------------------------------------------------ */

export async function updateProfile(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await db
    .update(users)
    .set({
      name: str(formData, "name") || user.name,
      phone: str(formData, "phone") || null,
      city: str(formData, "city") || null,
      country: str(formData, "country") || null,
      address: str(formData, "address") || null,
    })
    .where(eq(users.id, user.id));

  await logActivity(user.id, "profile.updated", "user", user.email);
  revalidatePath("/dashboard/profile");
  redirect("/dashboard/profile?updated=1");
}

export async function cancelTestDrive(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const id = num(formData, "id");
  const rows = await db.select().from(testDrives).where(eq(testDrives.id, id)).limit(1);
  const row = rows[0];
  if (!row) fail("/dashboard/test-drives", "Test drive not found");
  if (user.role === "customer" && row.customerId !== user.id) {
    fail("/dashboard/test-drives", "You can only cancel your own bookings");
  }

  await db.update(testDrives).set({ status: "cancelled" }).where(eq(testDrives.id, id));
  revalidatePath("/dashboard/test-drives");
  revalidatePath("/staff/test-drives");
  revalidatePath("/admin/test-drives");
  redirect("/dashboard/test-drives?cancelled=1");
}

/* ------------------------------------------------------------------ *
 * Payment
 * ------------------------------------------------------------------ */

export async function recordPayment(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const orderId = num(formData, "orderId");
  const amount = num(formData, "amount");
  const method = str(formData, "method") as
    | "full"
    | "loan"
    | "card"
    | "bank_transfer"
    | "emi";
  const reference = str(formData, "reference");
  const back = str(formData, "back") || `/dashboard/orders/${orderId}`;

  if (!orderId || !amount || amount <= 0) {
    fail(back, "Enter a valid amount");
  }

  const orderRows = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  const order = orderRows[0];
  if (!order) fail(back, "Order not found");
  if (user.role === "customer" && order.customerId !== user.id) {
    fail(back, "You do not have access to this order");
  }

  await db.insert(payments).values({
    orderId: order.id,
    customerId: order.customerId,
    amount: String(amount),
    method,
    reference: reference || `PAY-${Date.now().toString(36).toUpperCase()}`,
    status: "paid",
    paidAt: new Date(),
  });

  const paidRows = await db
    .select({ amount: payments.amount })
    .from(payments)
    .where(and(eq(payments.orderId, order.id), eq(payments.status, "paid")));
  const totalPaid = paidRows.reduce((sum, p) => sum + Number(p.amount), 0);

  if (totalPaid >= Number(order.total) - 0.01) {
    await db.update(invoices).set({ status: "paid" }).where(eq(invoices.orderId, order.id));
    await db.update(orders).set({ status: "processing" }).where(eq(orders.id, order.id));
  }

  await logActivity(user.id, "payment.recorded", "payment", `${order.orderNumber}`);
  revalidatePath("/dashboard/orders");
  revalidatePath("/dashboard/invoices");
  revalidatePath(`/dashboard/orders/${order.id}`);
  revalidatePath("/admin");
  redirect(`${back}?paid=1`);
}

/* ------------------------------------------------------------------ *
 * Staff / admin — test drives
 * ------------------------------------------------------------------ */

export async function updateTestDriveStatus(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    fail("/staff/test-drives", "Not authorised");
  }

  const id = num(formData, "id");
  const status = str(formData, "status") as
    | "pending"
    | "confirmed"
    | "completed"
    | "cancelled";
  const staffId = num(formData, "staffId");
  const back = str(formData, "back") || "/staff/test-drives";

  await db
    .update(testDrives)
    .set({ status, ...(staffId ? { staffId } : {}) })
    .where(eq(testDrives.id, id));

  await logActivity(user.id, "testdrive.updated", "test_drive", `#${id} → ${status}`);
  revalidatePath("/staff/test-drives");
  revalidatePath("/admin/test-drives");
  revalidatePath("/dashboard/test-drives");
  redirect(`${back}?updated=1`);
}

/* ------------------------------------------------------------------ *
 * Staff / admin — orders
 * ------------------------------------------------------------------ */

export async function updateOrderStatus(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    fail("/staff/orders", "Not authorised");
  }

  const id = num(formData, "id");
  const status = str(formData, "status") as
    | "pending"
    | "confirmed"
    | "processing"
    | "delivered"
    | "cancelled";
  const back = str(formData, "back") || "/staff/orders";

  const [order] = await db
    .update(orders)
    .set({ status })
    .where(eq(orders.id, id))
    .returning();

  if (!order) fail(back, "Order not found");

  if (status === "delivered") {
    await db.update(vehicles).set({ status: "sold" }).where(eq(vehicles.id, order.vehicleId));
    await db.update(invoices).set({ status: "paid" }).where(eq(invoices.orderId, order.id));
  }
  if (status === "cancelled") {
    await db
      .update(vehicles)
      .set({ status: "available" })
      .where(eq(vehicles.id, order.vehicleId));
  }

  await logActivity(user.id, "order.updated", "order", `${order.orderNumber} → ${status}`);
  revalidatePath("/staff/orders");
  revalidatePath("/admin/orders");
  revalidatePath("/dashboard/orders");
  revalidatePath(`/dashboard/orders/${order.id}`);
  redirect(`${back}?updated=1`);
}

/* ------------------------------------------------------------------ *
 * Staff / admin — inventory
 * ------------------------------------------------------------------ */

export async function createVehicle(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    fail("/staff/vehicles", "Not authorised");
  }

  const brand = str(formData, "brand");
  const model = str(formData, "model");
  const variant = str(formData, "variant");
  const year = num(formData, "year", new Date().getFullYear());
  const price = num(formData, "price");
  const imageUrl = str(formData, "imageUrl");
  const back = str(formData, "back") || "/staff/vehicles";

  if (!brand || !model || !variant || !price || !imageUrl) {
    fail(back, "Brand, model, variant, price and image are required");
  }

  const base = slugify(`${brand}-${model}-${variant}-${year}`);
  let slug = base;
  let counter = 2;
  while (
    (
      await db
        .select({ id: vehicles.id })
        .from(vehicles)
        .where(eq(vehicles.slug, slug))
        .limit(1)
    ).length
  ) {
    slug = `${base}-${counter++}`;
  }

  await db.insert(vehicles).values({
    slug,
    brand,
    model,
    variant,
    year,
    price: String(price),
    mileage: num(formData, "mileage"),
    fuelType: str(formData, "fuelType") || "Petrol",
    transmission: str(formData, "transmission") || "Automatic",
    engine: str(formData, "engine") || "N/A",
    powerHp: num(formData, "powerHp"),
    torqueNm: num(formData, "torqueNm"),
    topSpeedKph: num(formData, "topSpeedKph"),
    acceleration: String(num(formData, "acceleration")),
    bodyType: str(formData, "bodyType") || "Coupe",
    exteriorColor: str(formData, "exteriorColor") || "Standard",
    interiorColor: str(formData, "interiorColor") || "Standard",
    imageUrl,
    gallery: list(formData, "gallery"),
    features: list(formData, "features"),
    options: list(formData, "options"),
    stock: num(formData, "stock", 1),
    status: (str(formData, "status") || "available") as
      | "available"
      | "reserved"
      | "sold"
      | "incoming",
    featured: str(formData, "featured") === "on",
    description:
      str(formData, "description") ||
      `${brand} ${variant} — presented in pristine condition by Apex Motors.`,
  });

  await logActivity(user.id, "vehicle.created", "vehicle", `${brand} ${variant}`);
  revalidatePath("/staff/vehicles");
  revalidatePath("/admin/vehicles");
  revalidatePath("/vehicles");
  redirect(`${back}?created=1`);
}

export async function updateVehicle(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    fail("/staff/vehicles", "Not authorised");
  }

  const id = num(formData, "id");
  const price = str(formData, "price");
  const acceleration = str(formData, "acceleration");
  const back = str(formData, "back") || "/staff/vehicles";

  await db
    .update(vehicles)
    .set({
      brand: str(formData, "brand"),
      model: str(formData, "model"),
      variant: str(formData, "variant"),
      year: num(formData, "year"),
      price: price ? String(Number(price)) : undefined,
      mileage: num(formData, "mileage"),
      fuelType: str(formData, "fuelType"),
      transmission: str(formData, "transmission"),
      engine: str(formData, "engine"),
      powerHp: num(formData, "powerHp"),
      torqueNm: num(formData, "torqueNm"),
      topSpeedKph: num(formData, "topSpeedKph"),
      acceleration: acceleration ? String(Number(acceleration)) : undefined,
      bodyType: str(formData, "bodyType"),
      exteriorColor: str(formData, "exteriorColor"),
      interiorColor: str(formData, "interiorColor"),
      imageUrl: str(formData, "imageUrl"),
      stock: num(formData, "stock"),
      status: str(formData, "status") as
        | "available"
        | "reserved"
        | "sold"
        | "incoming",
      featured: str(formData, "featured") === "on",
      description: str(formData, "description"),
    })
    .where(eq(vehicles.id, id));

  await logActivity(user.id, "vehicle.updated", "vehicle", `#${id}`);
  revalidatePath("/staff/vehicles");
  revalidatePath("/admin/vehicles");
  revalidatePath("/vehicles");
  redirect(`${back}?updated=1`);
}

export async function deleteVehicle(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    fail("/admin/vehicles", "Only administrators can delete vehicles");
  }
  const id = num(formData, "id");
  await db.delete(vehicles).where(eq(vehicles.id, id));
  await logActivity(user.id, "vehicle.deleted", "vehicle", `#${id}`);
  revalidatePath("/admin/vehicles");
  revalidatePath("/staff/vehicles");
  revalidatePath("/vehicles");
  redirect("/admin/vehicles?deleted=1");
}

/* ------------------------------------------------------------------ *
 * Admin — users
 * ------------------------------------------------------------------ */

export async function createUser(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== "admin") {
    fail("/admin/users", "Only administrators can create users");
  }

  const name = str(formData, "name");
  const email = str(formData, "email").toLowerCase();
  const password = str(formData, "password");
  const role = (str(formData, "role") || "customer") as
    | "admin"
    | "staff"
    | "customer";

  if (!name || !email || password.length < 6) {
    fail("/admin/users", "Name, email and a 6+ character password are required");
  }

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existing.length) fail("/admin/users", "That email is already registered");

  await db.insert(users).values({
    name,
    email,
    passwordHash: await hashPassword(password),
    role,
    phone: str(formData, "phone") || null,
    city: str(formData, "city") || null,
    country: str(formData, "country") || null,
  });

  await logActivity(actor.id, "user.created", "user", `${email} (${role})`);
  revalidatePath("/admin/users");
  redirect("/admin/users?created=1");
}

export async function updateUser(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== "admin") {
    fail("/admin/users", "Only administrators can manage users");
  }

  const id = num(formData, "id");
  const role = str(formData, "role") as "admin" | "staff" | "customer";
  const isActive = str(formData, "isActive") === "on";
  const password = str(formData, "password");

  if (id === actor.id && role !== "admin") {
    fail("/admin/users", "You cannot remove your own administrator access");
  }

  await db
    .update(users)
    .set({
      name: str(formData, "name"),
      email: str(formData, "email").toLowerCase(),
      role,
      isActive,
      phone: str(formData, "phone") || null,
      city: str(formData, "city") || null,
      country: str(formData, "country") || null,
      ...(password ? { passwordHash: await hashPassword(password) } : {}),
    })
    .where(eq(users.id, id));

  await logActivity(actor.id, "user.updated", "user", `#${id}`);
  revalidatePath("/admin/users");
  redirect("/admin/users?updated=1");
}

export async function deleteUser(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== "admin") {
    fail("/admin/users", "Only administrators can delete users");
  }
  const id = num(formData, "id");
  if (id === actor.id) fail("/admin/users", "You cannot delete your own account");

  await db.delete(users).where(eq(users.id, id));
  await logActivity(actor.id, "user.deleted", "user", `#${id}`);
  revalidatePath("/admin/users");
  redirect("/admin/users?deleted=1");
}

/* ------------------------------------------------------------------ *
 * Admin — enquiries
 * ------------------------------------------------------------------ */

export async function toggleMessageHandled(formData: FormData): Promise<void> {
  const actor = await getCurrentUser();
  if (!actor || (actor.role !== "admin" && actor.role !== "staff")) {
    fail("/admin/messages", "Not authorised");
  }
  const id = num(formData, "id");
  const rows = await db
    .select({ handled: contactMessages.handled })
    .from(contactMessages)
    .where(eq(contactMessages.id, id))
    .limit(1);
  if (!rows[0]) fail("/admin/messages", "Message not found");

  await db
    .update(contactMessages)
    .set({ handled: !rows[0].handled })
    .where(eq(contactMessages.id, id));

  await logActivity(actor.id, "message.toggled", "message", `#${id}`);
  revalidatePath("/admin/messages");
  redirect("/admin/messages?updated=1");
}
