"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Loader2,
  LogIn,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const SLOTS = [
  "09:00", "09:45", "10:30", "11:15", "12:00",
  "13:30", "14:15", "15:00", "15:45", "16:30", "17:15", "18:00",
];

export type DriveVehicle = {
  id: number;
  brand: string;
  model: string;
  variant: string;
  imageUrl: string;
};

export function TestDriveForm({
  vehicles,
  isLoggedIn,
  preselectedVehicleId,
}: {
  vehicles: DriveVehicle[];
  isLoggedIn: boolean;
  preselectedVehicleId?: number;
}) {
  const router = useRouter();
  const [vehicleId, setVehicleId] = useState(
    String(preselectedVehicleId ?? vehicles[0]?.id ?? ""),
  );
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  });
  const [slot, setSlot] = useState("10:30");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);

  const selected = vehicles.find((v) => String(v.id) === vehicleId);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isLoggedIn) {
      router.push("/login?next=/test-drive");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/test-drives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId: Number(vehicleId),
          scheduledFor: `${date}T${slot}:00`,
          notes,
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(payload.error ?? "We could not complete the booking.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl border border-emerald-500/30 bg-emerald-500/[0.07] p-9 text-center"
      >
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-300">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h3 className="mt-6 font-display text-2xl font-semibold text-white">
          Your test drive is booked
        </h3>
        <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-white/55">
          {selected?.brand} {selected?.variant} on{" "}
          {new Date(`${date}T${slot}:00`).toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}{" "}
          at {slot}. A specialist will confirm your slot shortly.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => router.push("/dashboard/test-drives")}
            className="btn-shine rounded-full bg-gradient-to-r from-gold to-champagne px-6 py-3 text-[12.5px] font-bold text-void"
          >
            View my bookings
          </button>
          <button
            onClick={() => {
              setDone(false);
              setNotes("");
            }}
            className="rounded-full border border-white/15 px-6 py-3 text-[12.5px] font-semibold text-white/70 transition-colors hover:border-gold/50 hover:text-gold"
          >
            Book another
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-ash/55 bg-gradient-to-b from-graphite/85 to-carbon/90 p-7 sm:p-9"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/[0.12] text-gold">
          <CalendarCheck className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-display text-xl font-semibold text-white">
            Request a private viewing
          </h3>
          <p className="text-[12.5px] text-white/45">
            Two hours, your route, your specialist.
          </p>
        </div>
      </div>

      {!isLoggedIn && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.08] px-4 py-3.5">
          <LogIn className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p className="text-[12.5px] leading-relaxed text-amber-100/80">
            Please{" "}
            <button
              type="button"
              onClick={() => router.push("/login?next=/test-drive")}
              className="font-semibold text-amber-200 underline underline-offset-2"
            >
              sign in
            </button>{" "}
            to confirm your booking — we will keep your selection.
          </p>
        </div>
      )}

      <div className="mt-7 space-y-6">
        {/* Vehicle */}
        <div>
          <label className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/40">
            Vehicle
          </label>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.slice(0, 9).map((vehicle) => {
              const active = String(vehicle.id) === vehicleId;
              return (
                <button
                  type="button"
                  key={vehicle.id}
                  onClick={() => setVehicleId(String(vehicle.id))}
                  className={cn(
                    "group relative overflow-hidden rounded-xl border p-3 text-left transition-all duration-300",
                    active
                      ? "border-gold/60 bg-gold/[0.08]"
                      : "border-ash/55 bg-void/40 hover:border-ash hover:bg-void/70",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={vehicle.imageUrl}
                    alt=""
                    className="h-16 w-full rounded-lg object-cover opacity-70 transition-opacity group-hover:opacity-100"
                  />
                  <p
                    className={cn(
                      "mt-2.5 truncate text-[12.5px] font-semibold",
                      active ? "text-gold" : "text-white/75",
                    )}
                  >
                    {vehicle.brand}
                  </p>
                  <p className="truncate text-[11px] text-white/40">
                    {vehicle.variant}
                  </p>
                  {active && (
                    <span className="absolute right-2.5 top-2.5 grid h-5 w-5 place-items-center rounded-full bg-gold text-void">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Date & time */}
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/40">
              Preferred date
            </span>
            <input
              type="date"
              min={minDate}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="mt-2.5 w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-3 text-[13.5px] text-white focus:border-gold/50 focus:outline-none"
            />
          </label>

          <div>
            <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/40">
              Preferred time
            </span>
            <div className="mt-2.5 grid grid-cols-4 gap-2">
              {SLOTS.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setSlot(item)}
                  className={cn(
                    "rounded-lg border py-2 text-[12px] font-medium transition-all duration-200",
                    slot === item
                      ? "border-gold bg-gold text-void"
                      : "border-ash/55 bg-void/50 text-white/60 hover:border-gold/40 hover:text-white",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="block">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/40">
            Anything we should know? (optional)
          </span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Trade-in vehicle, preferred route, accessibility requirements, budget range…"
            className="mt-2.5 w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-3 text-[13.5px] text-white placeholder:text-white/25 focus:border-gold/50 focus:outline-none"
          />
        </label>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[12.5px] text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </motion.p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn-shine flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-6 py-3.5 text-[13px] font-bold tracking-wide text-void transition-transform duration-300 hover:scale-[1.015] disabled:opacity-60 disabled:hover:scale-100"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Confirming your slot…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Confirm test drive
            </>
          )}
        </button>

        <p className="flex items-center justify-center gap-2 text-[11px] text-white/30">
          <Clock className="h-3.5 w-3.5" />
          No obligation — you can reschedule at any time.
        </p>
      </div>

      <AnimatePresence />
    </form>
  );
}
