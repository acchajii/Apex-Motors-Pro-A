"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Car,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  createVehicle,
  deleteVehicle,
  updateVehicle,
} from "@/app/actions/portal";
import { StatusBadge } from "@/components/portal/ui";
import { VehicleImage } from "@/components/ui/VehicleImage";
import { cn, formatCurrency } from "@/lib/utils";

export type ManagedVehicle = {
  id: number;
  slug: string;
  brand: string;
  model: string;
  variant: string;
  year: number;
  price: string;
  mileage: number;
  fuelType: string;
  transmission: string;
  engine: string;
  powerHp: number;
  torqueNm: number;
  topSpeedKph: number;
  acceleration: string;
  bodyType: string;
  exteriorColor: string;
  interiorColor: string;
  imageUrl: string;
  stock: number;
  status: string;
  featured: boolean;
  description: string;
};

const BLANK = {
  brand: "",
  model: "",
  variant: "",
  year: new Date().getFullYear(),
  price: "",
  mileage: "0",
  fuelType: "Petrol",
  transmission: "8-Speed Automatic",
  engine: "",
  powerHp: "500",
  torqueNm: "600",
  topSpeedKph: "280",
  acceleration: "3.5",
  bodyType: "Coupe",
  exteriorColor: "",
  interiorColor: "",
  imageUrl: "https://images.pexels.com/photos/6952776/pexels-photo-6952776.jpeg?auto=compress&cs=tinysrgb&w=1400",
  stock: "1",
  status: "available",
  description: "",
  featured: false,
};

export function VehicleManager({
  vehicles,
  back,
  canDelete,
}: {
  vehicles: ManagedVehicle[];
  back: string;
  canDelete: boolean;
}) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<ManagedVehicle | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<ManagedVehicle | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return vehicles;
    return vehicles.filter((v) =>
      `${v.brand} ${v.model} ${v.variant} ${v.bodyType}`.toLowerCase().includes(term),
    );
  }, [vehicles, query]);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search inventory"
            className="w-full rounded-xl border border-ash/60 bg-void/60 py-2.5 pl-10 pr-3 text-[13px] text-white placeholder:text-white/30 focus:border-gold/50 focus:outline-none"
          />
        </div>
        <button
          onClick={() => setCreating(true)}
          className="btn-shine inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-5 py-2.5 text-[12.5px] font-bold text-void"
        >
          <Plus className="h-4 w-4" />
          Add vehicle
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left">
          <thead>
            <tr>
              {["Vehicle", "Price", "Spec", "Stock", "Status", "Featured", ""].map(
                (heading) => (
                  <th
                    key={heading}
                    className="border-b border-ash/50 px-4 py-3 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white/40"
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {filtered.map((vehicle) => (
              <tr
                key={vehicle.id}
                className="transition-colors hover:bg-white/[0.02]"
              >
                <td className="border-b border-ash/35 px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <VehicleImage
                      src={vehicle.imageUrl}
                      alt=""
                      className="h-11 w-16 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-white">
                        {vehicle.brand} {vehicle.model}
                      </p>
                      <p className="truncate text-[11.5px] text-white/40">
                        {vehicle.variant} · {vehicle.year}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5 text-[13px] font-semibold text-gold">
                  {formatCurrency(vehicle.price)}
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5 text-[12px] text-white/55">
                  {vehicle.powerHp} hp · {vehicle.acceleration}s
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5 text-[13px] text-white/70">
                  {vehicle.stock}
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5">
                  <StatusBadge status={vehicle.status} />
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5">
                  {vehicle.featured ? (
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
                      ★ Yes
                    </span>
                  ) : (
                    <span className="text-[12px] text-white/25">—</span>
                  )}
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setEditing(vehicle)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-ash/60 px-2.5 py-1.5 text-[11.5px] font-semibold text-white/60 transition-colors hover:border-gold/50 hover:text-gold"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    {canDelete && (
                      <button
                        onClick={() => setDeleting(vehicle)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-ash/60 px-2.5 py-1.5 text-[11.5px] font-semibold text-white/50 transition-colors hover:border-rose-400/50 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className="py-14 text-center text-[13px] text-white/40">
            No vehicles match your search.
          </p>
        )}
      </div>

      {/* Create modal */}
      <VehicleModal
        open={creating}
        onClose={() => setCreating(false)}
        action={createVehicle}
        back={back}
        vehicle={null}
      />

      {/* Edit modal */}
      <VehicleModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        action={updateVehicle}
        back={back}
        vehicle={editing}
      />

      {/* Delete confirm */}
      <AnimatePresence>
        {deleting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeleting(null)}
            className="fixed inset-0 z-[70] grid place-items-center bg-void/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-ash/60 bg-carbon p-6"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-rose-400/30 bg-rose-400/10 text-rose-300">
                  <Trash2 className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    Remove this vehicle?
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-white/50">
                    {deleting.brand} {deleting.variant} will be permanently
                    removed from the inventory. This cannot be undone.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setDeleting(null)}
                  className="flex-1 rounded-xl border border-ash/60 py-2.5 text-[12.5px] font-semibold text-white/65 transition-colors hover:border-white/30"
                >
                  Keep it
                </button>
                <form action={deleteVehicle} className="flex-1">
                  <input type="hidden" name="id" value={deleting.id} />
                  <button
                    type="submit"
                    className="w-full rounded-xl border border-rose-400/40 bg-rose-400/10 py-2.5 text-[12.5px] font-semibold text-rose-200 transition-colors hover:bg-rose-400 hover:text-void"
                  >
                    Delete
                  </button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function VehicleModal({
  open,
  onClose,
  action,
  back,
  vehicle,
}: {
  open: boolean;
  onClose: () => void;
  action: (formData: FormData) => Promise<void>;
  back: string;
  vehicle: ManagedVehicle | null;
}) {
  const [pending, setPending] = useState(false);
  const v = vehicle
    ? {
        brand: vehicle.brand,
        model: vehicle.model,
        variant: vehicle.variant,
        year: vehicle.year,
        price: Number(vehicle.price),
        mileage: vehicle.mileage,
        fuelType: vehicle.fuelType,
        transmission: vehicle.transmission,
        engine: vehicle.engine,
        powerHp: vehicle.powerHp,
        torqueNm: vehicle.torqueNm,
        topSpeedKph: vehicle.topSpeedKph,
        acceleration: Number(vehicle.acceleration),
        bodyType: vehicle.bodyType,
        exteriorColor: vehicle.exteriorColor,
        interiorColor: vehicle.interiorColor,
        imageUrl: vehicle.imageUrl,
        stock: vehicle.stock,
        status: vehicle.status,
        description: vehicle.description,
        featured: vehicle.featured,
      }
    : BLANK;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] grid place-items-start overflow-y-auto bg-void/85 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 26, scale: 0.97 }}
            onClick={(e) => e.stopPropagation()}
            className="my-8 w-full max-w-3xl overflow-hidden rounded-3xl border border-ash/60 bg-carbon shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-ash/50 p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/[0.12] text-gold">
                  <Car className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {vehicle ? "Edit vehicle" : "Add a vehicle"}
                  </h3>
                  <p className="text-[12px] text-white/45">
                    {vehicle
                      ? "Update specifications, pricing and availability."
                      : "Create a new listing in the Apex inventory."}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-ash/60 text-white/60 transition-colors hover:border-rose-400/60 hover:text-rose-300"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              action={async (formData: FormData) => {
                setPending(true);
                await action(formData);
                setPending(false);
              }}
              className="max-h-[70vh] overflow-y-auto p-6"
            >
              {vehicle && <input type="hidden" name="id" value={vehicle.id} />}
              <input type="hidden" name="back" value={back} />

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Text name="brand" label="Brand" defaultValue={v.brand} required />
                <Text name="model" label="Model" defaultValue={v.model} required />
                <Text name="variant" label="Variant" defaultValue={v.variant} required />
                <Text name="year" label="Year" type="number" defaultValue={v.year} required />
                <Text
                  name="price"
                  label="Price (USD)"
                  type="number"
                  defaultValue={v.price}
                  required
                />
                <Text name="mileage" label="Mileage" type="number" defaultValue={v.mileage} />
                <Text name="engine" label="Engine" defaultValue={v.engine} />
                <Text name="powerHp" label="Power (hp)" type="number" defaultValue={v.powerHp} />
                <Text name="torqueNm" label="Torque (Nm)" type="number" defaultValue={v.torqueNm} />
                <Text
                  name="topSpeedKph"
                  label="Top speed (km/h)"
                  type="number"
                  defaultValue={v.topSpeedKph}
                />
                <Text
                  name="acceleration"
                  label="0–60 (s)"
                  type="number"
                  step="0.1"
                  defaultValue={v.acceleration}
                />
                <Text name="stock" label="Stock" type="number" defaultValue={v.stock} />
                <Select
                  name="status"
                  label="Status"
                  defaultValue={v.status}
                  options={["available", "reserved", "sold", "incoming"]}
                />
                <Select
                  name="bodyType"
                  label="Body type"
                  defaultValue={v.bodyType}
                  options={["Coupe", "SUV", "Sedan", "Estate", "Convertible", "Spyder"]}
                />
                <Select
                  name="fuelType"
                  label="Fuel"
                  defaultValue={v.fuelType}
                  options={["Petrol", "Diesel", "Hybrid (Plug-in)", "Electric", "Mild Hybrid"]}
                />
                <Text
                  name="transmission"
                  label="Transmission"
                  defaultValue={v.transmission}
                />
                <Text
                  name="exteriorColor"
                  label="Exterior colour"
                  defaultValue={v.exteriorColor}
                />
                <Text
                  name="interiorColor"
                  label="Interior colour"
                  defaultValue={v.interiorColor}
                />
              </div>

              <label className="mt-4 block">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
                  Image URL
                </span>
                <input
                  name="imageUrl"
                  defaultValue={v.imageUrl}
                  required
                  className="mt-2 w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-2.5 text-[13px] text-white focus:border-gold/50 focus:outline-none"
                />
              </label>

              <label className="mt-4 block">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
                  Description
                </span>
                <textarea
                  name="description"
                  rows={4}
                  defaultValue={v.description}
                  className="mt-2 w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-2.5 text-[13px] text-white focus:border-gold/50 focus:outline-none"
                />
              </label>

              <label className="mt-4 flex items-center gap-2.5">
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={v.featured}
                  className="h-4 w-4 rounded border-ash/60 bg-void accent-[#c9a227]"
                />
                <span className="text-[13px] text-white/70">
                  Feature on the home page
                </span>
              </label>

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-ash/60 py-3 text-[12.5px] font-semibold text-white/65 transition-colors hover:border-white/30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="btn-shine flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold via-champagne to-gold py-3 text-[12.5px] font-bold text-void disabled:opacity-60"
                >
                  {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {vehicle ? "Save changes" : "Create listing"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Text({
  name,
  label,
  defaultValue,
  type = "text",
  step,
  required,
}: {
  name: string;
  label: string;
  defaultValue: string | number;
  type?: string;
  step?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-white/40">
        {label}
      </span>
      <input
        name={name}
        type={type}
        step={step}
        required={required}
        defaultValue={defaultValue}
        className={cn(
          "mt-1.5 w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-2.5 text-[13px] text-white focus:border-gold/50 focus:outline-none",
        )}
      />
    </label>
  );
}

function Select({
  name,
  label,
  defaultValue,
  options,
}: {
  name: string;
  label: string;
  defaultValue: string;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-white/40">
        {label}
      </span>
      <select
        name={name}
        defaultValue={defaultValue}
        className="mt-1.5 w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-2.5 text-[13px] text-white focus:border-gold/50 focus:outline-none"
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-carbon">
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
