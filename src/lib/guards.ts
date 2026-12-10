import { redirect } from "next/navigation";
import { getCurrentUser, homeForRole } from "@/lib/auth";
import type { User, UserRole } from "@/db/schema";

/**
 * Ensures a signed-in user with one of the given roles is present.
 * Redirects to the login screen or the user's own home when access is denied.
 */
export async function guard(
  roles: UserRole[],
  next?: string,
): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(next ?? "/dashboard")}`);
  }
  if (!roles.includes(user.role)) {
    redirect(homeForRole(user.role));
  }
  return user;
}
