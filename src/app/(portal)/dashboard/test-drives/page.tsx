import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { CalendarCheck, CalendarX2, Clock, MapPin } from "lucide-react";
import { db } from "@/db";
import { testDrives, vehicles } from "@/db/schema";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { cancelTestDrive } from "@/app/actions/portal";
import {
  EmptyState,
  Panel,
  PortalPageHeader,
  StatusBadge,
} from "@/components/portal/ui";
import { VehicleImage } from "@/components/ui/VehicleImage";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "My Test Drives" };

export default async function CustomerTestDrives() {
  const user = await guard(["customer"], "/dashboard/test-drives");
  await ensureSeeded();

  const rows = await db
    .select({
      id: testDrives.id,
      scheduledFor: testDrives.scheduledFor,
      status: testDrives.status,
      notes: testDrives.notes,
      createdAt: testDrives.createdAt,
      vehicleId: testDrives.vehicleId,
      vehicleBrand: vehicles.brand,
      vehicleVariant: vehicles.variant,
      vehicleImage: vehicles.imageUrl,
    })
    .from(testDrives)
    .leftJoin(vehicles, eq(testDrives.vehicleId, vehicles.id))
    .where(eq(testDrives.customerId, user.id))
    .orderBy(desc(testDrives.scheduledFor));

  return (
    <>
      <PortalPageHeader
        eyebrow="Client portal"
        title="My test drives"
        description="Every booking you have made, with live status updates from your specialist."
        action={
          <Link
            href="/test-drive"
            className="btn-shine inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-5 py-2.5 text-[12.5px] font-bold text-void"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            Book another
          </Link>
        }
      />

      {rows.length === 0 ? (
        <Panel>
          <EmptyState
            title="No test drives booked yet"
            description="Choose a vehicle, pick a slot and our specialist will have it ready for you."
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
        </Panel>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {rows.map((drive) => {
            const future = new Date(drive.scheduledFor).getTime() > Date.now();
            const cancellable =
              drive.status === "pending" ||
              drive.status === "confirmed" ||
              (drive.status === "completed" && future);
            return (
              <div
                key={drive.id}
                className="overflow-hidden rounded-2xl border border-ash/55 bg-gradient-to-b from-graphite/75 to-carbon/85"
              >
                <div className="flex gap-4 p-5">
                  <VehicleImage
                    src={drive.vehicleImage ?? ""}
                    alt=""
                    className="h-24 w-36 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-gold">
                          {drive.vehicleBrand}
                        </p>
                        <p className="mt-1 truncate font-display text-[15px] font-semibold text-white">
                          {drive.vehicleVariant}
                        </p>
                      </div>
                      <StatusBadge status={drive.status} />
                    </div>

                    <div className="mt-3 space-y-1.5 text-[12px] text-white/50">
                      <p className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-gold/70" />
                        {formatDateTime(drive.scheduledFor)}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-gold/70" />
                        1 Apex Boulevard, Marina District, San Francisco
                      </p>
                    </div>

                    {drive.notes && (
                      <p className="mt-3 rounded-lg border border-ash/45 bg-void/45 px-3 py-2 text-[11.5px] leading-relaxed text-white/45">
                        {drive.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-ash/45 px-5 py-3.5">
                  <Link
                    href={`/vehicles`}
                    className="text-[12px] font-semibold text-gold hover:text-champagne"
                  >
                    View this vehicle
                  </Link>
                  {cancellable ? (
                    <form action={cancelTestDrive}>
                      <input type="hidden" name="id" value={drive.id} />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-ash/60 px-3 py-1.5 text-[11.5px] font-semibold text-white/55 transition-colors hover:border-rose-400/50 hover:text-rose-300"
                      >
                        <CalendarX2 className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <span className="text-[11.5px] text-white/30">Closed</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
