import { z } from "zod";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { jsonError, jsonOk, parseBody } from "@/lib/api";
import { ensureSeeded } from "@/lib/seed";

const schema = z.object({
  name: z.string().min(2, "Please enter your name").max(80),
  email: z.string().min(3).email("Enter a valid email address"),
  phone: z.string().max(32).optional().or(z.literal("")),
  subject: z.string().min(3, "Please add a subject").max(140),
  message: z.string().min(10, "Message must be at least 10 characters").max(4000),
});

export async function POST(request: Request) {
  await ensureSeeded();

  const parsed = await parseBody(request, schema);
  if ("error" in parsed) return jsonError(parsed.error, 400);

  const [row] = await db
    .insert(contactMessages)
    .values({
      name: parsed.data.name.trim(),
      email: parsed.data.email.trim().toLowerCase(),
      phone: parsed.data.phone || null,
      subject: parsed.data.subject.trim(),
      message: parsed.data.message.trim(),
    })
    .returning({ id: contactMessages.id });

  return jsonOk({ id: row.id, received: true });
}
