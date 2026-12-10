import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Eye, Receipt } from "lucide-react";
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
import { formatCurrencyExact, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Invoices & Bills" };

export default async function CustomerInvoices() {
  const user = await guard(["customer"], "/dashboard/invoices");
  await ensureSeeded();

  const rows = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      subtotal: invoices.subtotal,
      tax: invoices.tax,
      discount: invoices.discount,
      total: invoices.total,
      status: invoices.status,
      issuedAt: invoices.issuedAt,
      dueAt: invoices.dueAt,
      orderNumber: orders.orderNumber,
      vehicleBrand: vehicles.brand,
      vehicleVariant: vehicles.variant,
    })
    .from(invoices)
    .leftJoin(orders, eq(invoices.orderId, orders.id))
    .leftJoin(vehicles, eq(orders.vehicleId, vehicles.id))
    .where(eq(invoices.customerId, user.id))
    .orderBy(desc(invoices.issuedAt));

  const outstanding = rows
    .filter((r) => r.status !== "paid" && r.status !== "void")
    .reduce((sum, r) => sum + Number(r.total), 0);

  return (
    <>
      <PortalPageHeader
        eyebrow="Client portal"
        title="Invoices & bills"
        description="Every bill generated for your purchases, ready to view or print."
        action={
          outstanding > 0 ? (
            <div className="rounded-full border border-amber-400/30 bg-amber-400/[0.08] px-4 py-2 text-[12px] font-semibold text-amber-200">
              {formatCurrencyExact(outstanding)} outstanding
            </div>
          ) : undefined
        }
      />

      <Panel bodyClassName="p-0">
        {rows.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No bills generated yet"
              description="When you reserve a vehicle, an invoice is created automatically and appears here."
            />
          </div>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Invoice</Th>
                <Th>Vehicle</Th>
                <Th>Order</Th>
                <Th>Issued</Th>
                <Th>Status</Th>
                <Th className="text-right">Total</Th>
                <Th className="text-right">Bill</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((invoice) => (
                <tr key={invoice.id} className="transition-colors hover:bg-white/[0.02]">
                  <Td className="font-mono text-[12px] text-white/70">
                    {invoice.invoiceNumber}
                  </Td>
                  <Td className="text-white/65">
                    {invoice.vehicleBrand} {invoice.vehicleVariant}
                  </Td>
                  <Td className="font-mono text-[11.5px] text-white/45">
                    {invoice.orderNumber}
                  </Td>
                  <Td className="whitespace-nowrap text-white/50">
                    {formatDate(invoice.issuedAt)}
                  </Td>
                  <Td>
                    <StatusBadge status={invoice.status} />
                  </Td>
                  <Td className="text-right font-semibold text-gold">
                    {formatCurrencyExact(invoice.total)}
                  </Td>
                  <Td className="text-right">
                    <Link
                      href={`/dashboard/invoices/${invoice.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/10 px-2.5 py-1.5 text-[11.5px] font-semibold text-champagne transition-colors hover:bg-gold hover:text-void"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Link>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>

      <p className="mt-5 flex items-center gap-2 text-[12px] text-white/30">
        <Receipt className="h-3.5 w-3.5" />
        Bills are generated automatically at reservation and marked paid once the
        order is delivered.
      </p>
    </>
  );
}
