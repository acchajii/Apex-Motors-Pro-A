"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { VehicleCard, type VehicleCardData } from "@/components/ui/VehicleCard";
import { formatCurrency } from "@/lib/utils";

const SORTS = [
  { value: "featured", label: "Featured first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "power-desc", label: "Most powerful" },
  { value: "year-desc", label: "Newest model year" },
];

export function InventoryBrowser({
  vehicles,
  initialBrand,
  initialBodyType,
  initialFuelType,
  initialFeatured,
}: {
  vehicles: VehicleCardData[];
  initialBrand?: string;
  initialBodyType?: string;
  initialFuelType?: string;
  initialFeatured?: boolean;
}) {
  const prices = vehicles.map((v) => Number(v.price));
  const maxPrice = Math.max(...prices, 1);
  const minPrice = Math.min(...prices, 0);

  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState(initialBrand ?? "all");
  const [bodyType, setBodyType] = useState(initialBodyType ?? "all");
  const [fuelType, setFuelType] = useState(initialFuelType ?? "all");
  const [status, setStatus] = useState("all");
  const [priceCap, setPriceCap] = useState(maxPrice);
  const [sort, setSort] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);

  const brands = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.brand))).sort(),
    [vehicles],
  );
  const bodyTypes = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.bodyType))).sort(),
    [vehicles],
  );
  const fuelTypes = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.fuelType))).sort(),
    [vehicles],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    let list = vehicles.filter((v) => {
      if (brand !== "all" && v.brand !== brand) return false;
      if (bodyType !== "all" && v.bodyType !== bodyType) return false;
      if (fuelType !== "all" && v.fuelType !== fuelType) return false;
      if (status !== "all" && v.status !== status) return false;
      if (Number(v.price) > priceCap) return false;
      if (initialFeatured && !v.featured) return false;
      if (term) {
        const haystack =
          `${v.brand} ${v.model} ${v.variant} ${v.bodyType} ${v.fuelType}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return Number(a.price) - Number(b.price);
        case "price-desc":
          return Number(b.price) - Number(a.price);
        case "power-desc":
          return b.powerHp - a.powerHp;
        case "year-desc":
          return b.year - a.year;
        default:
          return Number(b.featured) - Number(a.featured);
      }
    });

    return list;
  }, [
    vehicles,
    query,
    brand,
    bodyType,
    fuelType,
    status,
    priceCap,
    sort,
    initialFeatured,
  ]);

  const activeCount =
    (brand !== "all" ? 1 : 0) +
    (bodyType !== "all" ? 1 : 0) +
    (fuelType !== "all" ? 1 : 0) +
    (status !== "all" ? 1 : 0) +
    (priceCap < maxPrice ? 1 : 0);

  const reset = () => {
    setQuery("");
    setBrand("all");
    setBodyType("all");
    setFuelType("all");
    setStatus("all");
    setPriceCap(maxPrice);
    setSort("featured");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8">
      {/* Toolbar */}
      <div className="sticky top-[72px] z-30 -mx-5 mb-8 border-y border-ash/40 bg-void/85 px-5 py-4 backdrop-blur-xl sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search make, model or body type"
              className="w-full rounded-xl border border-ash/60 bg-carbon/80 py-2.5 pl-10 pr-3 text-[13px] text-white placeholder:text-white/30 focus:border-gold/50 focus:outline-none"
            />
          </div>

          <button
            onClick={() => setShowFilters((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl border border-ash/60 bg-carbon/80 px-4 py-2.5 text-[12.5px] font-medium text-white/75 transition-colors hover:border-gold/50 hover:text-gold"
          >
            <SlidersHorizontal className="h-4 w-4" />
              Filters
            {activeCount > 0 && (
              <span className="grid h-5 w-5 place-items-center rounded-full bg-gold text-[10px] font-bold text-void">
                {activeCount}
              </span>
            )}
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-ash/60 bg-carbon/80 px-4 py-2.5 text-[12.5px] text-white/75 focus:border-gold/50 focus:outline-none"
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value} className="bg-carbon">
                {option.label}
              </option>
            ))}
          </select>

          <div className="ml-auto flex items-center gap-3">
            <span className="text-[12px] text-white/40">
              <span className="font-semibold text-gold">{filtered.length}</span> of{" "}
              {vehicles.length} vehicles
            </span>
            {activeCount > 0 && (
              <button
                onClick={reset}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-white/45 transition-colors hover:text-rose-300"
              >
                <X className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                <FilterSelect
                  label="Marque"
                  value={brand}
                  onChange={setBrand}
                  options={brands.map((b) => ({ value: b, label: b }))}
                />
                <FilterSelect
                  label="Body type"
                  value={bodyType}
                  onChange={setBodyType}
                  options={bodyTypes.map((b) => ({ value: b, label: b }))}
                />
                <FilterSelect
                  label="Fuel / powertrain"
                  value={fuelType}
                  onChange={setFuelType}
                  options={fuelTypes.map((b) => ({ value: b, label: b }))}
                />
                <FilterSelect
                  label="Availability"
                  value={status}
                  onChange={setStatus}
                  options={[
                    { value: "available", label: "Available now" },
                    { value: "reserved", label: "Reserved" },
                    { value: "sold", label: "Sold" },
                    { value: "incoming", label: "Incoming" },
                  ]}
                />

                <div className="sm:col-span-2 lg:col-span-4">
                  <div className="flex items-center justify-between">
                    <label className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/40">
                      Maximum price
                    </label>
                    <span className="text-[12.5px] font-semibold text-gold">
                      {formatCurrency(priceCap)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={minPrice}
                    max={maxPrice}
                    step={1000}
                    value={priceCap}
                    onChange={(e) => setPriceCap(Number(e.target.value))}
                    className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ash accent-[#c9a227]"
                  />
                  <div className="mt-2 flex justify-between text-[10.5px] text-white/30">
                    <span>{formatCurrency(minPrice)}</span>
                    <span>{formatCurrency(maxPrice)}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ash/70 py-24 text-center">
          <p className="font-display text-lg text-white/70">No vehicles match</p>
          <p className="mt-2 text-[13px] text-white/40">
            Try widening your filters or clearing the search.
          </p>
          <button
            onClick={reset}
            className="mt-6 rounded-full border border-gold/40 bg-gold/10 px-5 py-2.5 text-[12.5px] font-semibold text-champagne transition-colors hover:bg-gold hover:text-void"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vehicle, index) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              index={index}
              priority={index < 3}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/40">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-ash/60 bg-carbon/80 px-3.5 py-2.5 text-[13px] text-white/80 focus:border-gold/50 focus:outline-none"
      >
        <option value="all" className="bg-carbon">
          All
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-carbon">
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
