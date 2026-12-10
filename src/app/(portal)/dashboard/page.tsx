import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import {
  ArrowRight,
  CalendarCheck,
  ClipboardList,
  Gauge,
  Receipt,
  Sparkles,
  Wallet,
} from "lucide-react";
import { db } from "@/db";
import { invoices, orders, payments, testDrives, vehicles } from "@/db/schema";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import {
  EmptyState,
  Panel,
  PortalPageHeader,
  StatCard,
  StatusBadge,
  Table,
  Td,
  Th,
} from "@/components/portal/ui";
import { VehicleImage } from "@/components/ui/VehicleImage";
import { formatCurrency, formatDateTime, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Client Portal" };

export default async function CustomerDashboard() {
  const user = await guard(["customer"], "/dashboard");
  await ensureSeeded();

  const driveRows = await db
    .select({
      id: testDrives.id,
      scheduledFor: testDrives.scheduledFor,
      status: testDrives.status,
      vehicleBrand: vehicles.brand,
      vehicleVariant: vehicles.variant,
      vehicleImage: vehicles.imageUrl,
    })
    .from(testDrives)
    .leftJoin(vehicles, eq(testDrives.vehicleId, vehicles.id))
    .where(eq(testDrives.customerId, user.id))
    .orderBy(desc(testDrives.scheduledFor));

  const orderRows = await db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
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

  const invoiceRows = await db
    .select()
    .from(invoices)
    .where(eq(invoices.customerId, user.id))
    .orderBy(desc(invoices.issuedAt));

  const paymentRows = await db
    .select()
    .from(payments)
    .where(eq(payments.customerId, user.id))
    .orderBy(desc(payments.createdAt));

  const totalSpent = paymentRows
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const outstanding = invoiceRows
    .filter((i) => i.status !== "paid" && i.status !== "void")
    .reduce((sum, i) => sum + Number(i.total), 0);

  const upcoming = driveRows.filter(
    (d) => new Date(d.scheduledFor).getTime() > Date.now() && d.status !== "cancelled",
  ).length;

  const suggestions = await db
    .select({
      id: vehicles.id,
      slug: vehicles.slug,
      brand: vehicles.brand,
      model: vehicles.model,
      variant: vehicles.variant,
      imageUrl: vehicles.imageUrl,
      price: vehicles.price,
    })
    .from(vehicles)
    .where(eq(vehicles.status, "available"))
    .limit(3);

  return (
    <>
      <PortalPageHeader
        eyebrow="Client portal"
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description="Track your test drives, orders and invoices — and pick up where you left off."
        action={
          <Link
            href="/vehicles"
            className="btn-shine inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-5 py-2.5 text-[12.5px] font-bold text-void"
          >
            Browse inventory
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Test drives"
          value={driveRows.length}
          hint={`${upcoming} upcoming`}
          icon={<Gauge className="h-4 w-4" />}
          tone="sky"
        />
        <StatCard
          label="Orders placed"
          value={orderRows.length}
          hint={`${orderRows.filter((o) => o.status === "delivered").length} delivered`}
          icon={<ClipboardList className="h-4 w-4" />}
          tone="violet"
        />
        <StatCard
          label="Invoices"
          value={invoiceRows.length}
          hint={`${formatCurrency(outstanding)} outstanding`}
          icon={<Receipt className="h-4 w-4" />}
          tone="gold"
        />
        <StatCard
          label="Total paid"
          value={formatCurrency(totalSpent)}
          hint="Across all purchases"
          icon={<Wallet className="h-4 w-4" />}
          tone="emerald"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Recent test drives"
          description="Your bookings and their current status"
          action={
            <Link
              href="/dashboard/test-drives"
              className="text-[12px] font-semibold text-gold hover:text-champagne"
            >
              View all
            </Link>
          }
          bodyClassName="p-0"
        >
          {driveRows.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No test drives yet"
                description="Book a private viewing and feel the car before you commit."
                action={
                  <Link
                    href="/test-drive"
                    className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-[12.5px] font-bold text-void"
                  >
                    <CalendarCheck className="h-3.5 w-3.5" />
                    Book a test drive
                  </Link>
                }
              />
            </div>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Vehicle</Th>
                  <Th>Scheduled</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {driveRows.slice(0, 5).map((drive) => (
                  <tr key={drive.id} className="transition-colors hover:bg-white/[0.02]">
                    <Td>
                      <div className="flex items-center gap-3">
                        <VehicleImage
                          src={drive.vehicleImage ?? ""}
                          alt=""
                          className="h-10 w-14 shrink-0 rounded-lg"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-white">
                            {drive.vehicleBrand}
                          </p>
                          <p className="truncate text-[11.5px] text-white/40">
                            {drive.vehicleVariant}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td className="whitespace-nowrap text-white/55">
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

        <Panel title="Recent orders" bodyClassName="p-0">
          {orderRows.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No orders yet"
                description="Reserve a vehicle and your bill is generated instantly."
              />
            </div>
          ) : (
            <div className="divide-y divide-ash/35">
              {orderRows.slice(0, 4).map((order) => (
                <Link
                  key={order.id}
                  href={`/dashboard/orders/${order.id}`}
                  className="flex items-center gap-3 p-4 transition-colors hover:bg-white/[0.02]"
                >
                  <VehicleImage
                    src={order.vehicleImage ?? ""}
                    alt=""
                    className="h-11 w-16 shrink-0 rounded-lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-white">
                      {order.vehicleBrand} {order.vehicleVariant}
                    </p>
                    <p className="text-[11px] text-white/40">
                      {order.orderNumber} · {timeAgo(order.createdAt)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[13px] font-semibold text-gold">
                      {formatCurrency(order.total)}
                    </p>
                    <StatusBadge status={order.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel
        className="mt-6"
        title="Recommended for you"
        description="Available vehicles we think match your taste"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          {suggestions.map((item) => (
            <Link
              key={item.id}
              href={`/vehicles/${item.slug}`}
              className="group overflow-hidden rounded-2xl border border-ash/55 bg-void/50 transition-all duration-300 hover:-translate-y-1 hover:border-gold/40"
            >
              <VehicleImage
                src={item.imageUrl}
                alt={item.variant}
                className="aspect-[16/10] w-full"
                imgClassName="transition-transform duration-700 group-hover:scale-105"
              />
              <div className="p-4">
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">
                  {item.brand}
                </p>
                <p className="mt-1 truncate text-[13.5px] font-semibold text-white">
                  {item.variant}
                </p>
                <p className="mt-1.5 text-[13px] font-semibold text-gold">
                  {formatCurrency(item.price)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Panel>

      <div className="mt-6 flex items-center gap-3 rounded-2xl border border-gold/25 bg-gold/[0.06] p-5">
        <Sparkles className="h-5 w-5 shrink-0 text-gold" />
        <p className="text-[13px] text-white/60">
          Looking for something specific? Your relationship manager can source
          to order —{" "}
          <Link href="/contact" className="font-semibold text-champagne hover:underline">
            send an enquiry
          </Link>
          .
        </p>
      </div>
    </>
  );
}
