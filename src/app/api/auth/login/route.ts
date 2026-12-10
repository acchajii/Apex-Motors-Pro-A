import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, homeForRole, verifyPassword } from "@/lib/auth";
import { jsonError, jsonOk, parseBody } from "@/lib/api";
import { ensureSeeded } from "@/lib/seed";

const schema = z.object({
  email: z.string().min(3).email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  await ensureSeeded();

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return jsonError(parsed.error, 400);

  const email = parsed.data.email.trim().toLowerCase();
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = rows[0];

  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return jsonError("Incorrect email or password", 401);
  }
  if (!user.isActive) {
    return jsonError("This account has been deactivated. Contact an administrator.", 403);
  }

  await createSession(user.id);

  return jsonOk({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    redirect: homeForRole(user.role),
  });
}
