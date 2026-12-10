import { Mail, Phone, Users } from "lucide-react";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { getCustomers } from "@/lib/portal-data";
import {
  EmptyState,
  Panel,
  PortalPageHeader,
  StatCard,
  Table,
  Td,
  Th,
} from "@/components/portal/ui";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Customers" };

export default async function StaffCustomers() {
  await guard(["staff", "admin"], "/staff/customers");
  await ensureSeeded();

  const customers = await getCustomers();
  const lifetime = customers.reduce((sum, c) => sum + c.lifetimeValue, 0);
  const drives = customers.reduce((sum, c) => sum + c.testDrives, 0);

  return (
    <>
      <PortalPageHeader
        eyebrow="Staff console"
        title="Customer directory"
        description="Every registered client, with their order history and lifetime value."
        action={
          <div className="flex items-center gap-2 rounded-full border border-ash/60 px-4 py-2 text-[12px] text-white/55">
            <Users className="h-3.5 w-3.5 text-gold" />
            {customers.length} clients
          </div>
        }
      />

      <div className="mb-6 grid gap-5 sm:grid-cols-3">
        <StatCard label="Registered clients" value={customers.length} icon={<Users className="h-4 w-4" />} />
        <StatCard
          label="Combined lifetime value"
          value={formatCurrency(lifetime)}
          tone="emerald"
          icon={<Mail className="h-4 w-4" />}
        />
        <StatCard
          label="Test drives booked"
          value={drives}
          tone="sky"
          icon={<Phone className="h-4 w-4" />}
        />
      </div>

      <Panel bodyClassName="p-0">
        {customers.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No customers registered yet"
              description="New client accounts appear here the moment they register."
            />
          </div>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Client</Th>
                <Th>Contact</Th>
                <Th>Location</Th>
                <Th>Orders</Th>
                <Th>Test drives</Th>
                <Th className="text-right">Lifetime value</Th>
                <Th>Joined</Th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr
                  key={customer.id}
                  className="transition-colors hover:bg-white/[0.02]"
                >
                  <Td>
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold to-[#8a6c12] text-[11px] font-bold text-void">
                        {customer.name
                          .split(" ")
                          .slice(0, 2)
                          .map((n) => n[0]?.toUpperCase())
                          .join("")}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-white">
                          {customer.name}
                        </p>
                        <p className="truncate text-[11.5px] text-white/40">
                          {customer.email}
                        </p>
                      </div>
                    </div>
                  </Td>
                  <Td className="text-[12.5px] text-white/60">
                    {customer.phone ?? "—"}
                  </Td>
                  <Td className="text-[12.5px] text-white/60">
                    {[customer.city, customer.country].filter(Boolean).join(", ") || "—"}
                  </Td>
                  <Td className="text-[13px] text-white/75">{customer.orders}</Td>
                  <Td className="text-[13px] text-white/75">{customer.testDrives}</Td>
                  <Td className="text-right text-[13px] font-semibold text-gold">
                    {formatCurrency(customer.lifetimeValue)}
                  </Td>
                  <Td className="whitespace-nowrap text-[12px] text-white/45">
                    {formatDate(customer.createdAt)}
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
