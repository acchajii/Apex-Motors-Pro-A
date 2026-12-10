import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { getOrders, getStats } from "@/lib/portal-data";
import { OrderManager } from "@/components/portal/OrderManager";
import { Panel, PortalPageHeader, StatCard } from "@/components/portal/ui";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Orders" };

export default async function AdminOrders() {
  await guard(["admin"], "/admin/orders");
  await ensureSeeded();

  const [orders, stats] = await Promise.all([getOrders(), getStats()]);

  return (
    <>
      <PortalPageHeader
        eyebrow="Administration"
        title="Order oversight"
        description="The full commercial pipeline — from reservation through delivery, with one-click status transitions."
      />

      <div className="mb-6 grid gap-5 sm:grid-cols-4">
        <StatCard label="All orders" value={stats.orders.total} />
        <StatCard
          label="Order value"
          value={formatCurrency(stats.orders.value)}
          tone="emerald"
        />
        <StatCard
          label="Delivered"
          value={stats.orders.breakdown.delivered ?? 0}
          tone="sky"
        />
        <StatCard
          label="Cancelled"
          value={stats.orders.breakdown.cancelled ?? 0}
          tone="rose"
        />
      </div>

      <Panel bodyClassName="p-5">
        <OrderManager
          orders={orders.map((o) => ({
            id: o.id,
            orderNumber: o.orderNumber,
            status: o.status,
            total: o.total,
            discount: o.discount,
            tax: o.tax,
            createdAt: o.createdAt,
            customerId: o.customerId,
            customerName: o.customerName ?? "Unknown",
            customerEmail: o.customerEmail ?? "",
            vehicleBrand: o.vehicleBrand ?? "",
            vehicleVariant: o.vehicleVariant ?? "",
            vehicleImage: o.vehicleImage ?? "",
          }))}
          back="/admin/orders"
        />
      </Panel>
    </>
  );
}
