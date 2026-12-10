import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser, hashPassword, logActivity } from "@/lib/auth";
import { jsonError, jsonOk, parseBody } from "@/lib/api";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return jsonError("Only administrators can manage users", 403);
  }

  const rows = await db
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

  return jsonOk(rows);
}

const schema = z.object({
  name: z.string().min(2, "Name is required").max(80),
  email: z.string().min(3).email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["admin", "staff", "customer"]),
  phone: z.string().max(32).optional().or(z.literal("")),
  city: z.string().max(80).optional().or(z.literal("")),
  country: z.string().max(80).optional().or(z.literal("")),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return jsonError("Only administrators can create users", 403);
  }

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return jsonError(parsed.error, 400);
  const data = parsed.data;

  const email = data.email.trim().toLowerCase();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length) return jsonError("That email is already registered", 409);

  const passwordHash = await hashPassword(data.password);
  const [row] = await db
    .insert(users)
    .values({
      name: data.name.trim(),
      email,
      passwordHash,
      role: data.role,
      phone: data.phone || null,
      city: data.city || null,
      country: data.country || null,
    })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      phone: users.phone,
      city: users.city,
      country: users.country,
      isActive: users.isActive,
      createdAt: users.createdAt,
    });

  await logActivity(user.id, "user.created", "user", `${row.email} (${row.role})`);
  return jsonOk(row, 201);
}
