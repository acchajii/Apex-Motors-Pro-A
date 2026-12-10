import Link from "next/link";
import { Eye, Receipt } from "lucide-react";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { getInvoices, getStats } from "@/lib/portal-data";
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
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Invoices" };

export default async function StaffInvoices() {
  await guard(["staff", "admin"], "/staff/invoices");
  await ensureSeeded();

  const [invoices, stats] = await Promise.all([getInvoices(), getStats()]);

  const outstanding = invoices
    .filter((i) => i.status !== "paid" && i.status !== "void")
    .reduce((sum, i) => sum + Number(i.total), 0);

  return (
    <>
      <PortalPageHeader
        eyebrow="Staff console"
        title="Invoices & billing"
        description="Every bill generated across the dealership, with outstanding balances highlighted."
      />

      <div className="mb-6 grid gap-5 sm:grid-cols-3">
        <StatCard
          label="Bills issued"
          value={stats.invoices.total}
          hint={formatCurrency(stats.invoices.value)}
          icon={<Receipt className="h-4 w-4" />}
        />
        <StatCard
          label="Outstanding"
          value={formatCurrency(outstanding)}
          hint="Awaiting settlement"
          tone="rose"
          icon={<Receipt className="h-4 w-4" />}
        />
        <StatCard
          label="Revenue collected"
          value={formatCurrency(stats.revenue)}
          tone="emerald"
          icon={<Receipt className="h-4 w-4" />}
        />
      </div>

      <Panel bodyClassName="p-0">
        {invoices.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No invoices generated yet"
              description="A bill is created automatically every time a vehicle is reserved."
            />
          </div>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Invoice</Th>
                <Th>Client</Th>
                <Th>Vehicle</Th>
                <Th>Issued</Th>
                <Th>Due</Th>
                <Th>Status</Th>
                <Th className="text-right">Total</Th>
                <Th className="text-right">Bill</Th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="transition-colors hover:bg-white/[0.02]"
                >
                  <Td className="font-mono text-[12px] text-white/70">
                    {invoice.invoiceNumber}
                  </Td>
                  <Td>
                    <p className="text-[12.5px] text-white/80">
                      {invoice.customerName}
                    </p>
                    <p className="text-[11px] text-white/40">
                      {invoice.customerEmail}
                    </p>
                  </Td>
                  <Td className="text-[12.5px] text-white/60">
                    {invoice.vehicleBrand} {invoice.vehicleVariant}
                  </Td>
                  <Td className="whitespace-nowrap text-[12px] text-white/50">
                    {formatDate(invoice.issuedAt)}
                  </Td>
                  <Td className="whitespace-nowrap text-[12px] text-white/50">
                    {formatDate(invoice.dueAt)}
                  </Td>
                  <Td>
                    <StatusBadge status={invoice.status} />
                  </Td>
                  <Td className="text-right text-[13px] font-semibold text-gold">
                    {formatCurrency(invoice.total)}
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
    </>
  );
}
