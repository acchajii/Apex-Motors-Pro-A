import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { BRANDS } from "@/lib/catalog";

const COLUMNS = [
  {
    title: "Inventory",
    links: [
      { label: "All Vehicles", href: "/vehicles" },
      { label: "Supercars", href: "/vehicles?bodyType=Coupe" },
      { label: "Luxury SUVs", href: "/vehicles?bodyType=SUV" },
      { label: "Electric & Hybrid", href: "/vehicles?fuelType=Electric" },
      { label: "Featured Stock", href: "/vehicles?featured=1" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Apex", href: "/about" },
      { label: "Our Brands", href: "/brands" },
      { label: "Contact", href: "/contact" },
      { label: "Test Drive", href: "/test-drive" },
      { label: "Sign In", href: "/login" },
    ],
  },
  {
    title: "Portals",
    links: [
      { label: "Customer Portal", href: "/dashboard" },
      { label: "Staff Console", href: "/staff" },
      { label: "Admin Panel", href: "/admin" },
      { label: "My Orders", href: "/dashboard/orders" },
      { label: "Invoices", href: "/dashboard/invoices" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-ash/50 bg-carbon">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[80%] -translate-x-1/2 rounded-full bg-gold/8 blur-[120px]" />

      <div className="relative mx-auto max-w-[1400px] px-5 py-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2.6fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/50">
              Apex Motors is an authorised luxury and performance dealership. We
              curate, certify and deliver the world&apos;s most desirable cars —
              with a private client experience built around you.
            </p>

            <div className="mt-7 space-y-3">
              <ContactRow icon={<MapPin className="h-4 w-4" />}>
                1 Apex Boulevard, Marina District, San Francisco, CA 94111
              </ContactRow>
              <ContactRow icon={<Phone className="h-4 w-4" />}>
                <a href="tel:+14155550100" className="transition-colors hover:text-gold">
                  +1 (415) 555-0100
                </a>
              </ContactRow>
              <ContactRow icon={<Mail className="h-4 w-4" />}>
                <a
                  href="mailto:concierge@apexmotors.com"
                  className="transition-colors hover:text-gold"
                >
                  concierge@apexmotors.com
                </a>
              </ContactRow>
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <h4 className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">
                  {column.title}
                </h4>
                <ul className="mt-5 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1 text-[13px] text-white/55 transition-colors hover:text-white"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3 w-3 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 border-t border-ash/40 pt-8">
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/30">
            Authorised retailer for
          </p>
          <div className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
            {BRANDS.map((brand) => (
              <Link
                key={brand.name}
                href={`/vehicles?brand=${encodeURIComponent(brand.name)}`}
                className="font-display text-[13px] font-semibold tracking-[0.18em] text-white/30 transition-colors hover:text-gold/90"
              >
                {brand.name.toUpperCase()}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-ash/40 pt-7 sm:flex-row">
          <p className="text-[11.5px] text-white/35">
            © {new Date().getFullYear()} Apex Motors. All rights reserved.
          </p>
          <div className="flex gap-6">
            {["Privacy", "Terms", "Warranty", "Financing"].map((item) => (
              <Link
                key={item}
                href="/about"
                className="text-[11.5px] text-white/35 transition-colors hover:text-gold"
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

function ContactRow({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 text-[13px] text-white/50">
      <span className="mt-0.5 text-gold/80">{icon}</span>
      <span className="leading-relaxed">{children}</span>
    </div>
  );
}
