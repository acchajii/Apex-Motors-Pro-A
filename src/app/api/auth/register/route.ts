import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, hashPassword } from "@/lib/auth";
import { jsonError, jsonOk, parseBody } from "@/lib/api";
import { ensureSeeded } from "@/lib/seed";
import { logActivity } from "@/lib/auth";

const schema = z.object({
  name: z.string().min(2, "Please enter your full name").max(80),
  email: z.string().min(3).email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().max(32).optional().or(z.literal("")),
  city: z.string().max(80).optional().or(z.literal("")),
  country: z.string().max(80).optional().or(z.literal("")),
});

export async function POST(request: Request) {
  await ensureSeeded();

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return jsonError(parsed.error, 400);

  const email = parsed.data.email.trim().toLowerCase();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    return jsonError("An account with that email already exists", 409);
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const [user] = await db
    .insert(users)
    .values({
      name: parsed.data.name.trim(),
      email,
      passwordHash,
      role: "customer",
      phone: parsed.data.phone || null,
      city: parsed.data.city || null,
      country: parsed.data.country || null,
      address: parsed.data.city || null,
    })
    .returning({ id: users.id, name: users.name, email: users.email, role: users.role });

  await createSession(user.id);
  await logActivity(user.id, "user.registered", "user", user.email);

  return jsonOk({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    redirect: "/dashboard",
  });
}
