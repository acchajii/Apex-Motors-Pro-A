import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ArrowRight, ClipboardList, Receipt } from "lucide-react";
import { db } from "@/db";
import { invoices, orders, vehicles } from "@/db/schema";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import {
  EmptyState,
  Panel,
  PortalPageHeader,
  StatusBadge,
  Table,
  Td,
  Th,
} from "@/components/portal/ui";
import { VehicleImage } from "@/components/ui/VehicleImage";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "My Orders" };

export default async function CustomerOrders() {
  const user = await guard(["customer"], "/dashboard/orders");
  await ensureSeeded();

  const rows = await db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      subtotal: orders.subtotal,
      tax: orders.tax,
      discount: orders.discount,
      total: orders.total,
      createdAt: orders.createdAt,
      vehicleBrand: vehicles.brand,
      vehicleVariant: vehicles.variant,
      vehicleImage: vehicles.imageUrl,
    })
    .from(orders)
    .leftJoin(vehicles, eq(orders.vehicleId, vehicles.id))
    .where(eq(orders.customerId, user.id))
    .orderBy(desc(orders.createdAt));

  const invoiceCounts = await db
    .select({ id: invoices.id, orderId: invoices.orderId, status: invoices.status })
    .from(invoices)
    .where(eq(invoices.customerId, user.id));

  return (
    <>
      <PortalPageHeader
        eyebrow="Client portal"
        title="My orders"
        description="Every purchase you have made, with the full financial breakdown and invoice."
        action={
          <Link
            href="/vehicles"
            className="btn-shine inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-5 py-2.5 text-[12.5px] font-bold text-void"
          >
            <ClipboardList className="h-3.5 w-3.5" />
            Find a vehicle
          </Link>
        }
      />

      <Panel bodyClassName="p-0">
        {rows.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No orders yet"
              description="Reserve a vehicle from the inventory and your order plus bill are created instantly."
              action={
                <Link
                  href="/vehicles"
                  className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-[12.5px] font-bold text-void"
                >
                  Browse inventory
                </Link>
              }
            />
          </div>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Vehicle</Th>
                <Th>Order</Th>
                <Th>Placed</Th>
                <Th>Total</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((order) => {
                const invoice = invoiceCounts.find((i) => i.orderId === order.id);
                return (
                  <tr key={order.id} className="transition-colors hover:bg-white/[0.02]">
                    <Td>
                      <div className="flex items-center gap-3">
                        <VehicleImage
                          src={order.vehicleImage ?? ""}
                          alt=""
                          className="h-11 w-16 shrink-0 rounded-lg"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-white">
                            {order.vehicleBrand}
                          </p>
                          <p className="truncate text-[11.5px] text-white/40">
                            {order.vehicleVariant}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td className="font-mono text-[12px] text-white/60">
                      {order.orderNumber}
                    </Td>
                    <Td className="whitespace-nowrap text-white/50">
                      {formatDate(order.createdAt)}
                    </Td>
                    <Td className="font-semibold text-gold">
                      {formatCurrency(order.total)}
                    </Td>
                    <Td>
                      <StatusBadge status={order.status} />
                    </Td>
                    <Td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {invoice && (
                          <Link
                            href={`/dashboard/invoices/${invoice.id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-ash/60 px-2.5 py-1.5 text-[11.5px] font-semibold text-white/60 transition-colors hover:border-gold/50 hover:text-gold"
                          >
                            <Receipt className="h-3.5 w-3.5" />
                            Bill
                          </Link>
                        )}
                        <Link
                          href={`/dashboard/orders/${order.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/10 px-2.5 py-1.5 text-[11.5px] font-semibold text-champagne transition-colors hover:bg-gold hover:text-void"
                        >
                          Open
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
