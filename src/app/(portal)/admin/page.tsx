import Link from "next/link";
import {
  ArrowRight,
  Car,
  ClipboardList,
  Gauge,
  Inbox,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { getDrives, getOrders, getStats } from "@/lib/portal-data";
import {
  Panel,
  PortalPageHeader,
  StatCard,
  StatusBadge,
  Table,
  Td,
  Th,
} from "@/components/portal/ui";
import { BrandChart, DonutChart, RevenueChart } from "@/components/portal/Charts";
import { VehicleImage } from "@/components/ui/VehicleImage";
import { formatCurrency, formatDateTime, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Admin Console" };

export default async function AdminDashboard() {
  const user = await guard(["admin"], "/admin");
  await ensureSeeded();

  const [stats, orders, drives] = await Promise.all([
    getStats(),
    getOrders(),
    getDrives(),
  ]);

  const pipeline = Object.entries(stats.orders.breakdown).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }));

  const stockMix = [
    { name: "Available", value: stats.vehicles.available },
    { name: "Reserved", value: stats.vehicles.reserved },
    { name: "Sold", value: stats.vehicles.sold },
    { name: "Incoming", value: stats.vehicles.incoming },
  ].filter((item) => item.value > 0);

  const upcoming = drives
    .filter(
      (d) =>
        new Date(d.scheduledFor).getTime() > Date.now() &&
        d.status !== "cancelled",
    )
    .slice(0, 5);

  return (
    <>
      <PortalPageHeader
        eyebrow="Administration"
        title={`Welcome, ${user.name.split(" ")[0]}`}
        description="Complete oversight of the dealership — revenue, inventory, people and every commercial transaction."
        action={
          <Link
            href="/admin/users"
            className="btn-shine inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-5 py-2.5 text-[12.5px] font-bold text-void"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Manage users
          </Link>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Inventory value"
          value={formatCurrency(stats.vehicles.inventoryValue)}
          hint={`${stats.vehicles.total} vehicles · ${stats.vehicles.available} available`}
          icon={<Car className="h-4 w-4" />}
        />
        <StatCard
          label="Revenue collected"
          value={formatCurrency(stats.revenue)}
          hint={`${stats.invoices.total} invoices raised`}
          tone="emerald"
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <StatCard
          label="Orders"
          value={stats.orders.total}
          hint={`${formatCurrency(stats.orders.value)} order value`}
          tone="violet"
          icon={<ClipboardList className="h-4 w-4" />}
        />
        <StatCard
          label="Users"
          value={stats.people.customers + stats.people.staff + 1}
          hint={`${stats.people.customers} clients · ${stats.people.staff} staff`}
          tone="sky"
          icon={<Users className="h-4 w-4" />}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Revenue performance"
          description="Settled payments across the last six months"
        >
          <RevenueChart data={stats.monthlyRevenue} />
        </Panel>

        <Panel title="Order pipeline" description="Distribution by status">
          <DonutChart data={pipeline} />
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-ash/50 pt-5">
            <div className="rounded-xl border border-ash/50 bg-void/40 p-3.5">
              <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-white/35">
                <Wallet className="h-3 w-3" />
                Outstanding
              </p>
              <p className="mt-1.5 font-display text-[17px] font-bold text-amber-300">
                {formatCurrency(
                  stats.invoices.value - stats.revenue > 0
                    ? stats.invoices.value - stats.revenue
                    : 0,
                )}
              </p>
            </div>
            <div className="rounded-xl border border-ash/50 bg-void/40 p-3.5">
              <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-white/35">
                <Inbox className="h-3 w-3" />
                Enquiries
              </p>
              <p className="mt-1.5 font-display text-[17px] font-bold text-white">
                {stats.messages}
              </p>
            </div>
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <Panel title="Stock by marque" description="Vehicles held per brand">
          <BrandChart
            data={stats.brandBreakdown.map((b) => ({
              brand: b.brand,
              count: b.count,
            }))}
          />
        </Panel>

        <Panel
          title="Upcoming test drives"
          description="The next scheduled private viewings"
          action={
            <Link
              href="/admin/test-drives"
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-gold hover:text-champagne"
            >
              Manage
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
          bodyClassName="p-0"
        >
          {upcoming.length === 0 ? (
            <p className="p-5 text-[13px] text-white/40">
              No upcoming test drives scheduled.
            </p>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Client</Th>
                  <Th>Vehicle</Th>
                  <Th>When</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {upcoming.map((drive) => (
                  <tr key={drive.id}>
                    <Td className="text-white/75">{drive.customerName}</Td>
                    <Td className="text-[12.5px] text-white/60">
                      {drive.vehicleBrand} {drive.vehicleVariant}
                    </Td>
                    <Td className="whitespace-nowrap text-[12px] text-white/50">
                      {formatDateTime(drive.scheduledFor)}
                    </Td>
                    <Td>
                      <StatusBadge status={drive.status} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Panel>
      </div>

      <Panel
        className="mt-6"
        title="Latest orders"
        description="Most recent commercial activity"
        action={
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-gold hover:text-champagne"
          >
            All orders
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
        bodyClassName="p-0"
      >
        {orders.length === 0 ? (
          <p className="p-5 text-[13px] text-white/40">No orders yet.</p>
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
                  <Td className="whitespace-nowrap text-[12px] text-white/45">
                    {timeAgo(order.createdAt)}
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
    </>
  );
}
