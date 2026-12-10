"use client";

import { useMemo, useState } from "react";
import { Check, Loader2, Search, X } from "lucide-react";
import { updateTestDriveStatus } from "@/app/actions/portal";
import { StatusBadge } from "@/components/portal/ui";
import { VehicleImage } from "@/components/ui/VehicleImage";
import { formatDateTime } from "@/lib/utils";

export type ManagedDrive = {
  id: number;
  scheduledFor: Date | string;
  status: string;
  notes: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  vehicleBrand: string;
  vehicleVariant: string;
  vehicleImage: string;
};

const STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;

export function TestDriveManager({
  drives,
  back,
}: {
  drives: ManagedDrive[];
  back: string;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [pendingId, setPendingId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return drives.filter((d) => {
      if (filter !== "all" && d.status !== filter) return false;
      if (!term) return true;
      return `${d.customerName} ${d.customerEmail} ${d.vehicleBrand} ${d.vehicleVariant}`
        .toLowerCase()
        .includes(term);
    });
  }, [drives, query, filter]);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {["all", ...STATUSES].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold capitalize transition-colors ${
                filter === status
                  ? "bg-gold text-void"
                  : "border border-ash/60 text-white/55 hover:border-gold/40 hover:text-gold"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search client or vehicle"
            className="w-full rounded-xl border border-ash/60 bg-void/60 py-2.5 pl-10 pr-3 text-[13px] text-white placeholder:text-white/30 focus:border-gold/50 focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-left">
          <thead>
            <tr>
              {["Client", "Vehicle", "Scheduled", "Status", "Update"].map((heading) => (
                <th
                  key={heading}
                  className="border-b border-ash/50 px-4 py-3 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white/40"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((drive) => (
              <tr key={drive.id} className="transition-colors hover:bg-white/[0.02]">
                <td className="border-b border-ash/35 px-4 py-3.5">
                  <p className="text-[13px] font-medium text-white">
                    {drive.customerName}
                  </p>
                  <p className="text-[11.5px] text-white/40">
                    {drive.customerEmail}
                  </p>
                  {drive.customerPhone && (
                    <p className="text-[11.5px] text-white/30">
                      {drive.customerPhone}
                    </p>
                  )}
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <VehicleImage
                      src={drive.vehicleImage}
                      alt=""
                      className="h-10 w-14 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] text-white/80">
                        {drive.vehicleBrand}
                      </p>
                      <p className="truncate text-[11px] text-white/40">
                        {drive.vehicleVariant}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5 text-[12.5px] whitespace-nowrap text-white/60">
                  {formatDateTime(drive.scheduledFor)}
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5">
                  <StatusBadge status={drive.status} />
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5">
                  <form
                    action={async (formData: FormData) => {
                      setPendingId(drive.id);
                      await updateTestDriveStatus(formData);
                      setPendingId(null);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input type="hidden" name="id" value={drive.id} />
                    <input type="hidden" name="back" value={back} />
                    <select
                      name="status"
                      defaultValue={drive.status}
                      className="rounded-lg border border-ash/60 bg-void/60 px-2.5 py-1.5 text-[12px] text-white focus:border-gold/50 focus:outline-none"
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status} className="bg-carbon">
                          {status[0].toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={pendingId === drive.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/10 px-2.5 py-1.5 text-[11.5px] font-semibold text-champagne transition-colors hover:bg-gold hover:text-void disabled:opacity-60"
                    >
                      {pendingId === drive.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Check className="h-3.5 w-3.5" />
                      )}
                      Save
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className="py-14 text-center text-[13px] text-white/40">
            No test drives match this view.
          </p>
        )}
      </div>

      <p className="mt-4 flex items-center gap-2 text-[12px] text-white/30">
        <X className="h-3.5 w-3.5" />
        Cancelled bookings remain on the record for reporting.
      </p>
    </>
  );
}
