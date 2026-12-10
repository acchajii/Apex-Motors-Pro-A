import Link from "next/link";
import { Check, KeyRound, ShieldCheck, UserRound } from "lucide-react";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { updateProfile } from "@/app/actions/portal";
import { Panel, PortalPageHeader, inputClass } from "@/components/portal/ui";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "My Profile" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await guard(["customer"], "/dashboard/profile");
  await ensureSeeded();
  const params = await searchParams;
  const updated = params.updated === "1";

  return (
    <>
      <PortalPageHeader
        eyebrow="Client portal"
        title="My profile"
        description="Keep your contact details current so your specialist can reach you quickly."
      />

      {updated && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] px-4 py-3 text-[12.5px] text-emerald-200">
          <Check className="h-4 w-4" />
          Your profile has been updated.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Personal details">
          <form action={updateProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
                  Full name
                </span>
                <input
                  name="name"
                  defaultValue={user.name}
                  required
                  className={`mt-2 ${inputClass}`}
                />
              </label>
              <label className="block">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
                  Email address
                </span>
                <input
                  value={user.email}
                  disabled
                  className={`mt-2 ${inputClass} cursor-not-allowed opacity-50`}
                />
              </label>
              <label className="block">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
                  Phone
                </span>
                <input
                  name="phone"
                  defaultValue={user.phone ?? ""}
                  placeholder="+1 415 555 0100"
                  className={`mt-2 ${inputClass}`}
                />
              </label>
              <label className="block">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
                  City
                </span>
                <input
                  name="city"
                  defaultValue={user.city ?? ""}
                  placeholder="San Francisco"
                  className={`mt-2 ${inputClass}`}
                />
              </label>
              <label className="block">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
                  Country
                </span>
                <input
                  name="country"
                  defaultValue={user.country ?? ""}
                  placeholder="USA"
                  className={`mt-2 ${inputClass}`}
                />
              </label>
              <label className="block">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
                  Address
                </span>
                <input
                  name="address"
                  defaultValue={user.address ?? ""}
                  placeholder="Street address"
                  className={`mt-2 ${inputClass}`}
                />
              </label>
            </div>

            <button
              type="submit"
              className="btn-shine rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-6 py-2.5 text-[12.5px] font-bold text-void"
            >
              Save changes
            </button>
          </form>
        </Panel>

        <div className="space-y-6">
          <Panel title="Account">
            <div className="space-y-3.5 text-[13px]">
              <Row
                icon={<UserRound className="h-3.5 w-3.5" />}
                label="Member since"
                value={formatDate(user.createdAt)}
              />
              <Row
                icon={<ShieldCheck className="h-3.5 w-3.5" />}
                label="Access level"
                value={user.role === "customer" ? "Private client" : user.role}
              />
              <Row
                icon={<KeyRound className="h-3.5 w-3.5" />}
                label="Session"
                value="Signed in · httpOnly cookie"
              />
            </div>
          </Panel>

          <Panel title="Your relationship manager">
            <p className="text-[13px] leading-relaxed text-white/55">
              Every Apex client is assigned a dedicated specialist who handles
              your vehicles, financing, servicing and any sourcing requests.
            </p>
            <Link
              href="/contact"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-2 text-[12px] font-semibold text-champagne transition-colors hover:bg-gold hover:text-void"
            >
              Contact the concierge
            </Link>
          </Panel>
        </div>
      </div>
    </>
  );
}

function Row({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="flex items-center gap-2 text-white/45">
        {icon}
        {label}
      </span>
      <span className="font-medium text-white/80">{value}</span>
    </div>
  );
}
