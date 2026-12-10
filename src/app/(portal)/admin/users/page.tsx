import { ShieldCheck, UserCog, Users } from "lucide-react";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { getUsers } from "@/lib/portal-data";
import { UsersManager } from "@/components/portal/UsersManager";
import { Panel, PortalPageHeader, StatCard } from "@/components/portal/ui";

export const dynamic = "force-dynamic";

export const metadata = { title: "Users & Roles" };

export default async function AdminUsers() {
  const current = await guard(["admin"], "/admin/users");
  await ensureSeeded();

  const users = await getUsers();
  const admins = users.filter((u) => u.role === "admin").length;
  const staff = users.filter((u) => u.role === "staff").length;
  const customers = users.filter((u) => u.role === "customer").length;

  return (
    <>
      <PortalPageHeader
        eyebrow="Administration"
        title="Users & access control"
        description="Create accounts, assign roles and control exactly who can reach the staff and administration consoles."
        action={
          <div className="flex items-center gap-2 rounded-full border border-ash/60 px-4 py-2 text-[12px] text-white/55">
            <ShieldCheck className="h-3.5 w-3.5 text-gold" />
            {users.length} accounts
          </div>
        }
      />

      <div className="mb-6 grid gap-5 sm:grid-cols-3">
        <StatCard
          label="Administrators"
          value={admins}
          icon={<ShieldCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Staff"
          value={staff}
          tone="sky"
          icon={<UserCog className="h-4 w-4" />}
        />
        <StatCard
          label="Customers"
          value={customers}
          tone="emerald"
          icon={<Users className="h-4 w-4" />}
        />
      </div>

      <Panel bodyClassName="p-5">
        <UsersManager
          users={users.map((u) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
            phone: u.phone,
            city: u.city,
            country: u.country,
            isActive: u.isActive,
            createdAt: u.createdAt,
          }))}
          currentUserId={current.id}
        />
      </Panel>
    </>
  );
}
