import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { getDrives } from "@/lib/portal-data";
import { TestDriveManager } from "@/components/portal/TestDriveManager";
import { Panel, PortalPageHeader } from "@/components/portal/ui";

export const dynamic = "force-dynamic";

export const metadata = { title: "Test Drive Management" };

export default async function StaffTestDrives() {
  await guard(["staff", "admin"], "/staff/test-drives");
  await ensureSeeded();

  const drives = await getDrives();

  return (
    <>
      <PortalPageHeader
        eyebrow="Staff console"
        title="Test drive management"
        description="Confirm, reschedule and close out every private viewing across the team."
      />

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
          back="/staff/test-drives"
        />
      </Panel>
    </>
  );
}
