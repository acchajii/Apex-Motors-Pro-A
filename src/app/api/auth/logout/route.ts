import { destroySession } from "@/lib/auth";
import { jsonOk } from "@/lib/api";

export async function POST(request: Request) {
  await destroySession();
  return jsonOk({ loggedOut: true });
}
