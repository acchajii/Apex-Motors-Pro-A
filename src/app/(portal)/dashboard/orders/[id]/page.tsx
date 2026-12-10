import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import {
  ArrowLeft,
  CreditCard,
  FileText,
  Receipt,
  Wallet,
} from "lucide-react";
import { db } from "@/db";
import { invoices, orders, payments, users, vehicles } from "@/db/schema";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { recordPayment } from "@/app/actions/portal";
import {
  Panel,
  PortalPageHeader,
  StatusBadge,
  Table,
  Td,
  Th,
} from "@/components/portal/ui";
import { VehicleImage } from "@/components/ui/VehicleImage";
import {
  PAYMENT_METHOD_LABELS,
  formatCurrency,
  formatCurrencyExact,
  formatDate,
  formatDateTime,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Order" };

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await guard(["customer", "staff", "admin"], "/dashboard/orders");
  await ensureSeeded();
  const { id } = await params;
  const orderId = Number(id);

  const rows = await db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      subtotal: orders.subtotal,
      tax: orders.tax,
      taxRate: orders.taxRate,
      discount: orders.discount,
      total: orders.total,
      notes: orders.notes,
      createdAt: orders.createdAt,
      customerId: orders.customerId,
      customerName: users.name,
      customerEmail: users.email,
      vehicleBrand: vehicles.brand,
      vehicleModel: vehicles.model,
      vehicleVariant: vehicles.variant,
      vehicleYear: vehicles.year,
      vehicleImage: vehicles.imageUrl,
    })
    .from(orders)
    .leftJoin(vehicles, eq(orders.vehicleId, vehicles.id))
    .leftJoin(users, eq(orders.customerId, users.id))
    .where(eq(orders.id, orderId))
    .limit(1);

  const order = rows[0];
  if (!order) notFound();
  if (user.role === "customer" && order.customerId !== user.id) notFound();

  const invoiceRows = await db
    .select()
    .from(invoices)
    .where(eq(invoices.orderId, orderId))
    .orderBy(desc(invoices.id));

  const paymentRows = await db
    .select()
    .from(payments)
    .where(eq(payments.orderId, orderId))
    .orderBy(desc(payments.id));

  const paid = paymentRows
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const balance = Math.max(Number(order.total) - paid, 0);

  return (
    <>
      <Link
        href="/dashboard/orders"
        className="mb-5 inline-flex items-center gap-2 text-[12.5px] font-medium text-white/45 transition-colors hover:text-gold"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to my orders
      </Link>

      <PortalPageHeader
        eyebrow={`Order ${order.orderNumber}`}
        title={`${order.vehicleBrand} ${order.vehicleVariant}`}
        description={`Reserved on ${formatDate(order.createdAt)} · ${order.vehicleYear} model`}
        action={<StatusBadge status={order.status} />}
      />

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel title="Order summary" bodyClassName="p-0">
            <div className="flex flex-wrap gap-5 p-5">
              <VehicleImage
                src={order.vehicleImage ?? ""}
                alt=""
                className="h-32 w-48 shrink-0 rounded-xl"
              />
              <div className="min-w-[200px] flex-1 space-y-2.5 text-[13px]">
                <Line label="Vehicle" value={`${order.vehicleBrand} ${order.vehicleVariant}`} />
                <Line label="Model year" value={String(order.vehicleYear)} />
                <Line label="Order number" value={order.orderNumber} mono />
                <Line label="Order date" value={formatDate(order.createdAt)} />
                <Line
                  label="Total"
                  value={formatCurrencyExact(order.total)}
                  accent
                />
              </div>
            </div>

            {order.notes && (
              <div className="border-t border-ash/45 px-5 py-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
                  Notes
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-white/60">
                  {order.notes}
                </p>
              </div>
            )}
          </Panel>

          <Panel
            title="Payments"
            description="Every transaction recorded against this order"
            bodyClassName="p-0"
          >
            {paymentRows.length === 0 ? (
              <p className="p-5 text-[13px] text-white/40">
                No payments recorded yet.
              </p>
            ) : (
              <Table>
                <thead>
                  <tr>
                    <Th>Reference</Th>
                    <Th>Method</Th>
                    <Th>Date</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Amount</Th>
                  </tr>
                </thead>
                <tbody>
                  {paymentRows.map((payment) => (
                    <tr key={payment.id}>
                      <Td className="font-mono text-[12px] text-white/60">
                        {payment.reference}
                      </Td>
                      <Td className="text-white/60">
                        {PAYMENT_METHOD_LABELS[payment.method] ?? payment.method}
                      </Td>
                      <Td className="whitespace-nowrap text-white/50">
                        {formatDateTime(payment.paidAt ?? payment.createdAt)}
                      </Td>
                      <Td>
                        <StatusBadge status={payment.status} />
                      </Td>
                      <Td className="text-right font-semibold text-gold">
                        {formatCurrencyExact(payment.amount)}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>

          {invoiceRows.length > 0 && (
            <Panel title="Generated bills" bodyClassName="p-0">
              <div className="divide-y divide-ash/35">
                {invoiceRows.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-lg border border-gold/25 bg-gold/[0.08] text-gold">
                        <FileText className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-mono text-[12.5px] text-white">
                          {invoice.invoiceNumber}
                        </p>
                        <p className="text-[11px] text-white/40">
                          Issued {formatDate(invoice.issuedAt)} ·{" "}
                          {formatCurrencyExact(invoice.total)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={invoice.status} />
                      <Link
                        href={`/dashboard/invoices/${invoice.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/10 px-3 py-1.5 text-[11.5px] font-semibold text-champagne transition-colors hover:bg-gold hover:text-void"
                      >
                        <Receipt className="h-3.5 w-3.5" />
                        View bill
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel title="Balance due">
            <div className="space-y-3 text-[13px]">
              <Line label="Order total" value={formatCurrencyExact(order.total)} />
              <Line label="Paid to date" value={formatCurrencyExact(paid)} accent />
              <div className="flex items-center justify-between border-t border-ash/50 pt-3">
                <span className="font-semibold text-white">Balance due</span>
                <span className="font-display text-xl font-bold text-gold">
                  {formatCurrencyExact(balance)}
                </span>
              </div>
            </div>

            {balance > 0 && (
              <form
                action={recordPayment}
                className="mt-5 space-y-3 border-t border-ash/50 pt-5"
              >
                <input type="hidden" name="orderId" value={order.id} />
                <input
                  type="hidden"
                  name="back"
                  value={`/dashboard/orders/${order.id}`}
                />
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/40">
                  <CreditCard className="h-3.5 w-3.5 text-gold/70" />
                  Make a payment
                </p>
                <select
                  name="method"
                  defaultValue="card"
                  className="w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-2.5 text-[13px] text-white focus:border-gold/50 focus:outline-none"
                >
                  {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
                    <option key={value} value={value} className="bg-carbon">
                      {label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  name="amount"
                  step="0.01"
                  min="0.01"
                  defaultValue={balance.toFixed(2)}
                  placeholder="Amount"
                  required
                  className="w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-2.5 text-[13px] text-white placeholder:text-white/25 focus:border-gold/50 focus:outline-none"
                />
                <input
                  type="text"
                  name="reference"
                  placeholder="Reference / transaction ID (optional)"
                  className="w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-2.5 text-[13px] text-white placeholder:text-white/25 focus:border-gold/50 focus:outline-none"
                />
                <button
                  type="submit"
                  className="btn-shine flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-5 py-3 text-[12.5px] font-bold text-void"
                >
                  <Wallet className="h-4 w-4" />
                  Record payment
                </button>
              </form>
            )}
          </Panel>

          <Panel title="Need help?">
            <p className="text-[13px] leading-relaxed text-white/55">
              Your relationship manager will walk you through handover, delivery
              and any remaining paperwork.
            </p>
            <Link
              href="/contact"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-2 text-[12px] font-semibold text-champagne transition-colors hover:bg-gold hover:text-void"
            >
              Contact the concierge
            </Link>
          </Panel>
        </div>
      </div>
    </>
  );
}

function Line({
  label,
  value,
  mono,
  accent,
}: {
  label: string;
  value: string;
  mono?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-white/45">{label}</span>
      <span
        className={
          mono
            ? "font-mono text-[12.5px] text-white/70"
            : accent
              ? "font-display text-[15px] font-bold text-gold"
              : "font-medium text-white/80"
        }
      >
        {value}
      </span>
    </div>
  );
}
