import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser, hashPassword, logActivity } from "@/lib/auth";
import { jsonError, jsonOk, parseBody } from "@/lib/api";

export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().min(2).max(80).optional(),
  email: z.string().min(3).email().optional(),
  password: z.string().min(6).optional(),
  role: z.enum(["admin", "staff", "customer"]).optional(),
  phone: z.string().max(32).nullable().optional(),
  city: z.string().max(80).nullable().optional(),
  country: z.string().max(80).nullable().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== "admin") {
    return jsonError("Only administrators can manage users", 403);
  }

  const { id } = await params;
  const targetId = Number(id);
  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return jsonError(parsed.error, 400);

  const data: Record<string, unknown> = { ...parsed.data };
  if (data.password) {
    data.passwordHash = await hashPassword(String(data.password));
    delete data.password;
  }
  if (data.email) data.email = String(data.email).trim().toLowerCase();

  if (targetId === actor.id && data.role && data.role !== "admin") {
    return jsonError("You cannot remove your own administrator access", 400);
  }
  if (targetId === actor.id && data.isActive === false) {
    return jsonError("You cannot deactivate your own account", 400);
  }

  const [row] = await db.update(users).set(data).where(eq(users.id, targetId)).returning({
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

  if (!row) return jsonError("User not found", 404);
  await logActivity(actor.id, "user.updated", "user", row.email);
  return jsonOk(row);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== "admin") {
    return jsonError("Only administrators can remove users", 403);
  }

  const { id } = await params;
  const targetId = Number(id);
  if (targetId === actor.id) return jsonError("You cannot delete your own account", 400);

  const [row] = await db
    .delete(users)
    .where(eq(users.id, targetId))
    .returning({ id: users.id, email: users.email });

  if (!row) return jsonError("User not found", 404);
  await logActivity(actor.id, "user.deleted", "user", row.email);
  return jsonOk({ deleted: true, id: row.id });
}
