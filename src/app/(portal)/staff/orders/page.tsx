import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { getOrders } from "@/lib/portal-data";
import { OrderManager } from "@/components/portal/OrderManager";
import { Panel, PortalPageHeader } from "@/components/portal/ui";

export const dynamic = "force-dynamic";

export const metadata = { title: "Order Management" };

export default async function StaffOrders() {
  await guard(["staff", "admin"], "/staff/orders");
  await ensureSeeded();

  const orders = await getOrders();

  return (
    <>
      <PortalPageHeader
        eyebrow="Staff console"
        title="Order management"
        description="Move orders through the pipeline — reserving a car marks it reserved, delivery marks it sold."
      />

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
          back="/staff/orders"
        />
      </Panel>
    </>
  );
}
