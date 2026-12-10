import { Car } from "lucide-react";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { getInventory } from "@/lib/portal-data";
import { VehicleManager } from "@/components/portal/VehicleManager";
import { Panel, PortalPageHeader } from "@/components/portal/ui";

export const dynamic = "force-dynamic";

export const metadata = { title: "Inventory Management" };

export default async function StaffVehicles() {
  await guard(["staff", "admin"], "/staff/vehicles");
  await ensureSeeded();

  const inventory = await getInventory();

  return (
    <>
      <PortalPageHeader
        eyebrow="Staff console"
        title="Inventory management"
        description="Add, edit and price the cars on the Apex forecourt. Changes publish to the public site instantly."
        action={
          <div className="flex items-center gap-2 rounded-full border border-ash/60 px-4 py-2 text-[12px] text-white/55">
            <Car className="h-3.5 w-3.5 text-gold" />
            {inventory.length} vehicles
          </div>
        }
      />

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
          back="/staff/vehicles"
          canDelete={false}
        />
      </Panel>
    </>
  );
}
