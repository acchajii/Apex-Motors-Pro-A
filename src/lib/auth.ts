import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users, type User, type UserRole } from "@/db/schema";

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "apex-motors-apex-motors-apex-motors-secret-key",
);

export const SESSION_COOKIE = "apex_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: number) {
  const token = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  await db.insert(sessions).values({ userId, token, expiresAt });

  const jwt = await new SignJWT({ uid: userId, sid: token })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(SECRET);

  const store = await cookies();
  store.set(SESSION_COOKIE, jwt, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession() {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (raw) {
    try {
      const { payload } = await jwtVerify(raw, SECRET);
      if (payload.sid) {
        await db.delete(sessions).where(eq(sessions.token, String(payload.sid)));
      }
    } catch {
      /* token already invalid — nothing to clean up */
    }
  }
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return null;

  try {
    const { payload } = await jwtVerify(raw, SECRET);
    const uid = Number(payload.uid);
    if (!Number.isFinite(uid)) return null;
    const rows = await db.select().from(users).where(eq(users.id, uid)).limit(1);
    const user = rows[0];
    if (!user || !user.isActive) return null;
    return user;
  } catch {
    return null;
  }
}

export function homeForRole(role: UserRole) {
  switch (role) {
    case "admin":
      return "/admin";
    case "staff":
      return "/staff";
    default:
      return "/dashboard";
  }
}

export async function requireUser(roles?: UserRole[]) {
  const user = await getCurrentUser();
  if (!user) return { user: null, error: "unauthorized" as const };
  if (roles && !roles.includes(user.role)) {
    return { user, error: "forbidden" as const };
  }
  return { user, error: null };
}

export async function logActivity(
  userId: number | null,
  action: string,
  entity: string,
  detail?: string,
) {
  try {
    const { activityLog } = await import("@/db/schema");
    await db.insert(activityLog).values({ userId, action, entity, detail: detail ?? null });
  } catch {
    /* logging must never break a request */
  }
}
