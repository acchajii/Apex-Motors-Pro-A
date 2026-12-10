import { getCurrentUser } from "@/lib/auth";
import { NavClient } from "@/components/site/NavClient";

export async function Navbar() {
  const user = await getCurrentUser();
  return (
    <NavClient
      user={
        user
          ? { name: user.name, email: user.email, role: user.role }
          : null
      }
    />
  );
}
