import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { getDrives, getStats } from "@/lib/portal-data";
import { TestDriveManager } from "@/components/portal/TestDriveManager";
import { Panel, PortalPageHeader, StatCard } from "@/components/portal/ui";

export const dynamic = "force-dynamic";

export const metadata = { title: "Test Drives" };

export default async function AdminTestDrives() {
  await guard(["admin"], "/admin/test-drives");
  await ensureSeeded();

  const [drives, stats] = await Promise.all([getDrives(), getStats()]);

  return (
    <>
      <PortalPageHeader
        eyebrow="Administration"
        title="Test drive oversight"
        description="Every booking across the dealership, with the ability to confirm, complete or cancel on behalf of the team."
      />

      <div className="mb-6 grid gap-5 sm:grid-cols-4">
        <StatCard label="Pending" value={stats.testDrives.pending ?? 0} tone="sky" />
        <StatCard
          label="Confirmed"
          value={stats.testDrives.confirmed ?? 0}
          tone="emerald"
        />
        <StatCard label="Completed" value={stats.testDrives.completed ?? 0} />
        <StatCard
          label="Cancelled"
          value={stats.testDrives.cancelled ?? 0}
          tone="rose"
        />
      </div>

      <Panel bodyClassName="p-5">
        <TestDriveManager
          drives={drives.map((d) => ({
            id: d.id,
            scheduledFor: d.scheduledFor,
            status: d.status,
            notes: d.notes,
            customerName: d.customerName ?? "Unknown",
            customerEmail: d.customerEmail ?? "",
            customerPhone: d.customerPhone,
            vehicleBrand: d.vehicleBrand ?? "",
            vehicleVariant: d.vehicleVariant ?? "",
            vehicleImage: d.vehicleImage ?? "",
          }))}
          back="/admin/test-drives"
        />
      </Panel>
    </>
  );
}
