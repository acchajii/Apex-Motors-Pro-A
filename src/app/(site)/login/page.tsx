import { redirect } from "next/navigation";
import { getCurrentUser, homeForRole } from "@/lib/auth";
import { AuthForms } from "@/components/auth/AuthForms";
import { Logo } from "@/components/site/Logo";
import { IMG } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sign in",
  description:
    "Sign in to Apex Motors — customer, staff and administrator portals for booking test drives, managing orders and invoices.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = Array.isArray(params.next) ? params.next[0] : params.next;
  const user = await getCurrentUser();
  if (user && !next) redirect(homeForRole(user.role));

  return (
    <section className="relative min-h-screen overflow-hidden bg-void pt-28 pb-20">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={IMG.hero}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-[0.13]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-void/85 via-void/70 to-void" />
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-20" />
      <div className="pointer-events-none absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-gold/[0.08] blur-[130px]" />

      <div className="relative mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="mb-10 flex flex-col items-center text-center">
          <Logo />
          <h1 className="mt-7 font-display text-[clamp(1.9rem,4.4vw,3rem)] font-bold tracking-[-0.03em] text-white">
            Welcome back to Apex
          </h1>
          <p className="mt-3 max-w-lg text-[14.5px] text-white/45">
            Sign in to manage your vehicles, test drives, orders and invoices —
            or step into the staff and administration consoles.
          </p>
        </div>

        <AuthForms />
      </div>
    </section>
  );
}
