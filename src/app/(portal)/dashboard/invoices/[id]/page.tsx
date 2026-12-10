import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { db } from "@/db";
import { invoices, orders, users, vehicles } from "@/db/schema";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { PrintButton } from "@/components/portal/PrintButton";
import { StatusBadge } from "@/components/portal/ui";
import { Logo } from "@/components/site/Logo";
import {
  formatCurrency,
  formatCurrencyExact,
  formatDate,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Bill" };

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await guard(["customer", "staff", "admin"], "/dashboard/invoices");
  await ensureSeeded();
  const { id } = await params;

  const rows = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      items: invoices.items,
      subtotal: invoices.subtotal,
      tax: invoices.tax,
      taxRate: invoices.taxRate,
      discount: invoices.discount,
      total: invoices.total,
      status: invoices.status,
      notes: invoices.notes,
      issuedAt: invoices.issuedAt,
      dueAt: invoices.dueAt,
      issuedTo: invoices.issuedTo,
      orderNumber: orders.orderNumber,
      customerId: invoices.customerId,
      customerName: users.name,
      customerEmail: users.email,
      customerPhone: users.phone,
      customerAddress: users.address,
      customerCity: users.city,
      customerCountry: users.country,
      vehicleBrand: vehicles.brand,
      vehicleModel: vehicles.model,
      vehicleVariant: vehicles.variant,
      vehicleYear: vehicles.year,
    })
    .from(invoices)
    .leftJoin(orders, eq(invoices.orderId, orders.id))
    .leftJoin(users, eq(invoices.customerId, users.id))
    .leftJoin(vehicles, eq(orders.vehicleId, vehicles.id))
    .where(eq(invoices.id, Number(id)))
    .limit(1);

  const invoice = rows[0];
  if (!invoice) notFound();
  if (user.role === "customer" && invoice.customerId !== user.id) notFound();

  const items = (invoice.items ?? []) as Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/dashboard/invoices"
          className="inline-flex items-center gap-2 text-[12.5px] font-medium text-white/45 transition-colors hover:text-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to invoices
        </Link>
        <PrintButton />
      </div>

      <article className="overflow-hidden rounded-3xl border border-ash/55 bg-[#fbfaf7] text-[#16181d] shadow-[0_40px_90px_-50px_rgba(0,0,0,0.9)] print:border-0 print:shadow-none">
        {/* Header */}
        <header className="relative overflow-hidden bg-[#0c0e13] px-8 py-9 text-white print:bg-[#0c0e13]">
          <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[#c9a227]/20 blur-3xl" />
          <div className="relative flex flex-wrap items-start justify-between gap-6">
            <div>
              <Logo />
              <p className="mt-5 max-w-[280px] text-[11.5px] leading-relaxed text-white/45">
                1 Apex Boulevard, Marina District
                <br />
                San Francisco, CA 94111
                <br />
                concierge@apexmotors.com · +1 (415) 555-0100
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#c9a227]">
                Tax Invoice
              </p>
              <p className="mt-2 font-display text-2xl font-bold">
                {invoice.invoiceNumber}
              </p>
              <div className="mt-3 flex justify-end">
                <StatusBadge status={invoice.status} />
              </div>
            </div>
          </div>
        </header>

        {/* Meta */}
        <div className="grid gap-6 border-b border-[#e5e1d8] px-8 py-7 sm:grid-cols-3">
          <Meta
            label="Billed to"
            primary={invoice.customerName ?? invoice.issuedTo}
            lines={[
              invoice.customerEmail ?? "",
              invoice.customerPhone ?? "",
              [invoice.customerAddress, invoice.customerCity, invoice.customerCountry]
                .filter(Boolean)
                .join(", "),
            ]}
          />
          <Meta
            label="Invoice details"
            primary={invoice.orderNumber ?? "—"}
            lines={[
              `Issued: ${formatDate(invoice.issuedAt)}`,
              `Due: ${formatDate(invoice.dueAt)}`,
              `Order: ${invoice.orderNumber ?? "—"}`,
            ]}
          />
          <Meta
            label="Vehicle"
            primary={`${invoice.vehicleBrand ?? ""} ${invoice.vehicleVariant ?? ""}`}
            lines={[
              invoice.vehicleModel ? `Model: ${invoice.vehicleModel}` : "",
              invoice.vehicleYear ? `Year: ${invoice.vehicleYear}` : "",
            ].filter(Boolean)}
          />
        </div>

        {/* Line items */}
        <div className="px-8 py-7">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr>
                <th className="border-b border-[#e5e1d8] pb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a8377]">
                  Description
                </th>
                <th className="border-b border-[#e5e1d8] pb-3 text-right text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a8377]">
                  Qty
                </th>
                <th className="border-b border-[#e5e1d8] pb-3 text-right text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a8377]">
                  Unit price
                </th>
                <th className="border-b border-[#e5e1d8] pb-3 text-right text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a8377]">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={index}>
                  <td className="border-b border-[#efece4] py-4 text-[13px] font-medium text-[#16181d]">
                    {item.description}
                  </td>
                  <td className="border-b border-[#efece4] py-4 text-right text-[13px] text-[#5d5749]">
                    {item.quantity}
                  </td>
                  <td className="border-b border-[#efece4] py-4 text-right text-[13px] text-[#5d5749]">
                    {formatCurrencyExact(item.unitPrice)}
                  </td>
                  <td className="border-b border-[#efece4] py-4 text-right text-[13px] font-semibold text-[#16181d]">
                    {formatCurrencyExact(item.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="mt-7 flex justify-end">
            <div className="w-full max-w-[320px] space-y-2.5 text-[13px]">
              <TotalRow label="Subtotal" value={formatCurrencyExact(invoice.subtotal)} />
              {Number(invoice.discount) > 0 && (
                <TotalRow
                  label="Discount"
                  value={`− ${formatCurrencyExact(invoice.discount)}`}
                />
              )}
              <TotalRow
                label={`Tax (${invoice.taxRate}%)`}
                value={formatCurrencyExact(invoice.tax)}
              />
              <div className="flex items-center justify-between border-t-2 border-[#16181d] pt-3">
                <span className="font-display text-[15px] font-bold text-[#16181d]">
                  Total due
                </span>
                <span className="font-display text-xl font-bold text-[#a6801a]">
                  {formatCurrencyExact(invoice.total)}
                </span>
              </div>
              <p className="pt-1 text-right text-[11px] text-[#8a8377]">
                {formatCurrency(invoice.total)} inclusive of all charges
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-[#e5e1d8] bg-[#f3f0e8] px-8 py-7">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-md">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#a6801a]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Apex Assurance
              </p>
              <p className="mt-2 text-[11.5px] leading-relaxed text-[#5d5749]">
                {invoice.notes ??
                  "This vehicle is covered by a 24-month Apex Assurance warranty, including 240-point certification and a full service history."}
              </p>
            </div>
            <div className="text-right text-[11px] leading-relaxed text-[#8a8377]">
              <p>Apex Motors Ltd · Company No. 09182417</p>
              <p>VAT No. GB 412 8873 21</p>
              <p className="mt-2">
                Generated {formatDate(invoice.issuedAt)} · {invoice.invoiceNumber}
              </p>
            </div>
          </div>
        </footer>
      </article>

      <p className="no-print mt-6 text-center text-[12px] text-white/30">
        This bill is valid without a physical signature. Keep it for your
        records.
      </p>
    </div>
  );
}

function Meta({
  label,
  primary,
  lines,
}: {
  label: string;
  primary: string;
  lines: string[];
}) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a8377]">
        {label}
      </p>
      <p className="mt-2 text-[13.5px] font-semibold text-[#16181d]">{primary}</p>
      {lines.filter(Boolean).map((line) => (
        <p key={line} className="mt-0.5 text-[11.5px] leading-relaxed text-[#5d5749]">
          {line}
        </p>
      ))}
    </div>
  );
}

function TotalRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[#5d5749]">{label}</span>
      <span className="font-medium text-[#16181d]">{value}</span>
    </div>
  );
}
