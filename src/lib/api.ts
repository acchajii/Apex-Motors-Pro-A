import { z } from "zod";
import type { ZodTypeAny } from "zod";

export function jsonOk<T>(data: T, status = 200) {
  return Response.json({ ok: true, data }, { status });
}

export function jsonError(message: string, status = 400, extra?: unknown) {
  return Response.json({ ok: false, error: message, ...(extra ? { extra } : {}) }, { status });
}

export async function parseBody<T extends ZodTypeAny>(
  request: Request,
  schema: T,
): Promise<{ data: z.infer<T> } | { error: string }> {
  try {
    const raw = await request.json();
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return {
        error: first
          ? `${first.path.join(".") || "field"}: ${first.message}`
          : "Invalid request payload",
      };
    }
    return { data: parsed.data };
  } catch {
    return { error: "Request body must be valid JSON" };
  }
}

export const emailSchema = z
  .string()
  .min(3, "Email is required")
  .email("Enter a valid email address")
  .transform((value) => value.trim().toLowerCase());

export const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .max(128, "Password is too long");
