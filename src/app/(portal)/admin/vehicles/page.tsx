import { Car } from "lucide-react";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { getInventory } from "@/lib/portal-data";
import { VehicleManager } from "@/components/portal/VehicleManager";
import { Panel, PortalPageHeader, StatCard } from "@/components/portal/ui";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Inventory Administration" };

export default async function AdminVehicles() {
  await guard(["admin"], "/admin/vehicles");
  await ensureSeeded();

  const inventory = await getInventory();
  const value = inventory.reduce((sum, v) => sum + Number(v.price), 0);
  const available = inventory.filter((v) => v.status === "available").length;
  const sold = inventory.filter((v) => v.status === "sold").length;

  return (
    <>
      <PortalPageHeader
        eyebrow="Administration"
        title="Inventory administration"
        description="Full control of the forecourt — create, edit, price and retire listings across every marque."
        action={
          <div className="flex items-center gap-2 rounded-full border border-ash/60 px-4 py-2 text-[12px] text-white/55">
            <Car className="h-3.5 w-3.5 text-gold" />
            {inventory.length} vehicles
          </div>
        }
      />

      <div className="mb-6 grid gap-5 sm:grid-cols-3">
        <StatCard
          label="Total inventory value"
          value={formatCurrency(value)}
          icon={<Car className="h-4 w-4" />}
        />
        <StatCard
          label="Available to sell"
          value={available}
          tone="emerald"
          icon={<Car className="h-4 w-4" />}
        />
        <StatCard label="Sold" value={sold} tone="sky" icon={<Car className="h-4 w-4" />} />
      </div>

      <Panel bodyClassName="p-5">
        <VehicleManager
          vehicles={inventory.map((v) => ({
            id: v.id,
            slug: v.slug,
            brand: v.brand,
            model: v.model,
            variant: v.variant,
            year: v.year,
            price: v.price,
            mileage: v.mileage,
            fuelType: v.fuelType,
            transmission: v.transmission,
            engine: v.engine,
            powerHp: v.powerHp,
            torqueNm: v.torqueNm,
            topSpeedKph: v.topSpeedKph,
            acceleration: v.acceleration,
            bodyType: v.bodyType,
            exteriorColor: v.exteriorColor,
            interiorColor: v.interiorColor,
            imageUrl: v.imageUrl,
            stock: v.stock,
            status: v.status,
            featured: v.featured,
            description: v.description,
          }))}
          back="/admin/vehicles"
          canDelete
        />
      </Panel>
    </>
  );
}
