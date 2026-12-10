import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import {
  ArrowRight,
  Car,
  ClipboardList,
  Gauge,
  Receipt,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { getOrders, getStats } from "@/lib/portal-data";
import {
  Panel,
  PortalPageHeader,
  StatCard,
  StatusBadge,
  Table,
  Td,
  Th,
} from "@/components/portal/ui";
import { RevenueChart } from "@/components/portal/Charts";
import { VehicleImage } from "@/components/ui/VehicleImage";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Staff Console" };

export default async function StaffDashboard() {
  const user = await guard(["staff", "admin"], "/staff");
  await ensureSeeded();

  const [stats, orders] = await Promise.all([getStats(), getOrders()]);

  const pipeline = Object.entries(stats.orders.breakdown).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }));

  return (
    <>
      <PortalPageHeader
        eyebrow="Staff console"
        title={`Good day, ${user.name.split(" ")[0]}`}
        description="Live view of inventory, test drives and order pipeline across the dealership."
        action={
          <Link
            href="/staff/test-drives"
            className="btn-shine inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-5 py-2.5 text-[12.5px] font-bold text-void"
          >
            <Gauge className="h-3.5 w-3.5" />
            Manage test drives
          </Link>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Inventory value"
          value={formatCurrency(stats.vehicles.inventoryValue)}
          hint={`${stats.vehicles.total} vehicles on the lot`}
          icon={<Car className="h-4 w-4" />}
        />
        <StatCard
          label="Revenue collected"
          value={formatCurrency(stats.revenue)}
          hint={`${stats.orders.total} orders all time`}
          icon={<TrendingUp className="h-4 w-4" />}
          tone="emerald"
        />
        <StatCard
          label="Test drives"
          value={
            (stats.testDrives.pending ?? 0) +
            (stats.testDrives.confirmed ?? 0) +
            (stats.testDrives.completed ?? 0)
          }
          hint={`${stats.testDrives.pending ?? 0} awaiting confirmation`}
          icon={<Gauge className="h-4 w-4" />}
          tone="sky"
        />
        <StatCard
          label="Active clients"
          value={stats.people.customers}
          hint={`${stats.people.staff} staff members`}
          icon={<Users className="h-4 w-4" />}
          tone="violet"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Revenue collected"
          description="Last six months of settled payments"
        >
          <RevenueChart data={stats.monthlyRevenue} />
        </Panel>

        <Panel title="Order pipeline" description="Orders by current status">
          {pipeline.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-white/40">
              No orders yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {pipeline.map((item) => {
                const percent = stats.orders.total
                  ? Math.round((item.value / stats.orders.total) * 100)
                  : 0;
                return (
                  <li key={item.name}>
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="text-white/60">{item.name}</span>
                      <span className="font-semibold text-white">
                        {item.value}
                        <span className="ml-1.5 text-[11px] font-normal text-white/35">
                          {percent}%
                        </span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/8">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-gold to-champagne"
                        style={{ width: `${Math.max(percent, 3)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-ash/50 pt-5">
            <MiniStat
              icon={<Wallet className="h-3.5 w-3.5" />}
              label="Order value"
              value={formatCurrency(stats.orders.value)}
            />
            <MiniStat
              icon={<Receipt className="h-3.5 w-3.5" />}
              label="Invoices"
              value={String(stats.invoices.total)}
            />
          </div>
        </Panel>
      </div>

      <Panel
        className="mt-6"
        title="Latest orders"
        description="Most recent activity across the pipeline"
        action={
          <Link
            href="/staff/orders"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-gold hover:text-champagne"
          >
            All orders
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
        bodyClassName="p-0"
      >
        {orders.length === 0 ? (
          <p className="p-5 text-[13px] text-white/40">No orders recorded yet.</p>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Order</Th>
                <Th>Client</Th>
                <Th>Vehicle</Th>
                <Th>Placed</Th>
                <Th>Total</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 6).map((order) => (
                <tr key={order.id} className="transition-colors hover:bg-white/[0.02]">
                  <Td className="font-mono text-[12px] text-gold">
                    {order.orderNumber}
                  </Td>
                  <Td className="text-white/70">{order.customerName}</Td>
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <VehicleImage
                        src={order.vehicleImage ?? ""}
                        alt=""
                        className="h-9 w-12 shrink-0 rounded-lg"
                      />
                      <span className="truncate text-[12.5px] text-white/70">
                        {order.vehicleBrand} {order.vehicleVariant}
                      </span>
                    </div>
                  </Td>
                  <Td className="whitespace-nowrap text-white/50">
                    {formatDateTime(order.createdAt)}
                  </Td>
                  <Td className="font-semibold text-gold">
                    {formatCurrency(order.total)}
                  </Td>
                  <Td>
                    <StatusBadge status={order.status} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>

      <p className="mt-6 flex items-center gap-2 text-[12px] text-white/30">
        <ClipboardList className="h-3.5 w-3.5" />
        Signed in as {user.name} ({user.email})
      </p>
    </>
  );
}

function MiniStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-ash/50 bg-void/40 p-3.5">
      <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-white/35">
        {icon}
        {label}
      </p>
      <p className="mt-1.5 font-display text-[17px] font-bold text-white">{value}</p>
    </div>
  );
}
