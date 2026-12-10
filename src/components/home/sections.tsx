import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  CreditCard,
  Headphones,
  KeyRound,
  Scale,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { Reveal, RevealScale, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { VehicleCard, type VehicleCardData } from "@/components/ui/VehicleCard";
import { BRANDS } from "@/lib/catalog";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  action?: React.ReactNode;
}) {
  return (
    <div
      className={
        align === "center"
          ? "mx-auto flex max-w-3xl flex-col items-center text-center"
          : "flex max-w-3xl flex-col items-start"
      }
    >
      <Reveal>
        <span className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.3em] text-gold">
          <span className="h-px w-7 bg-gold/50" />
          {eyebrow}
        </span>
      </Reveal>
      <Reveal delay={0.08}>
        <h2 className="mt-4 font-display text-[clamp(1.9rem,4.4vw,3.15rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
          {title}
        </h2>
      </Reveal>
      {description && (
        <Reveal delay={0.16}>
          <p
            className={
              align === "center"
                ? "mt-5 max-w-2xl text-[15px] leading-relaxed text-white/50"
                : "mt-5 max-w-2xl text-[15px] leading-relaxed text-white/50"
            }
          >
            {description}
          </p>
        </Reveal>
      )}
      {action && (
        <Reveal delay={0.24}>
          <div className="mt-7">{action}</div>
        </Reveal>
      )}
    </div>
  );
}

export function FeaturedFleet({
  vehicles,
}: {
  vehicles: VehicleCardData[];
}) {
  return (
    <section className="relative py-24 sm:py-28">
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-[70%] -translate-x-1/2 gold-rule" />
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Curated Collection"
          title="Featured performance & luxury vehicles"
          description="Every car in our showroom is hand-selected, 240-point inspected and backed by an Apex assurance warranty."
          action={
            <Link
              href="/vehicles"
              className="group inline-flex items-center gap-2.5 rounded-full border border-gold/35 bg-gold/[0.07] px-6 py-3 text-[12.5px] font-semibold tracking-wide text-champagne transition-colors duration-300 hover:bg-gold hover:text-void"
            >
              View the full inventory
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          }
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle, index) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} index={index} priority={index < 3} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function StatsBand() {
  const stats = [
    { value: 4200, suffix: "+", label: "Vehicles delivered annually" },
    { value: 16, suffix: "+", label: "Years of combined expertise" },
    { value: 98, suffix: "%", label: "Client satisfaction score" },
    { value: 240, suffix: "-pt", label: "Inspection on every vehicle" },
  ];

  return (
    <section className="relative overflow-hidden border-y border-ash/40 bg-gradient-to-b from-carbon via-void to-carbon py-20">
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-30" />
      <div className="relative mx-auto grid max-w-[1400px] gap-10 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Reveal key={stat.label} delay={index * 0.1}>
            <div className="text-center lg:text-left">
              <p className="font-display text-[clamp(2.1rem,4.6vw,3.4rem)] font-bold leading-none gold-text">
                <CountUp to={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-3 text-[12px] uppercase tracking-[0.18em] text-white/40">
                {stat.label}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const PILLARS = [
  {
    icon: BadgeCheck,
    title: "240-Point Certified",
    body: "Every vehicle passes a full forensic inspection — paint depth, engine, transmission, chassis and electronics — before it ever reaches our showroom floor.",
    span: "md:col-span-2",
    accent: true,
  },
  {
    icon: ShieldCheck,
    title: "Apex Assurance",
    body: "24 months / 40,000 miles of comprehensive warranty coverage on every car we sell, transferable to the next owner.",
  },
  {
    icon: KeyRound,
    title: "Global Delivery",
    body: "White-glove delivery to your door anywhere in the world, with registration, insurance and export paperwork handled by our concierge team.",
  },
  {
    icon: CreditCard,
    title: "Tailored Finance",
    body: "In-house finance desk structuring leases, balloons and EMIs around your cash flow — approval in under 24 hours.",
    span: "md:col-span-2",
  },
  {
    icon: Headphones,
    title: "Lifetime Concierge",
    body: "A dedicated relationship manager for the life of your ownership.",
  },
  {
    icon: Scale,
    title: "Best-in-Class Trade-In",
    body: "Instant valuation with transparent market pricing.",
  },
];

export function WhyApex() {
  return (
    <section className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="The Apex Standard"
          title="A dealership experience engineered around you"
          description="Buying a performance car should feel effortless. We built every part of the Apex experience around transparency, speed and craftsmanship."
        />

        <Stagger className="mt-14 grid gap-5 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <StaggerItem
              key={pillar.title}
              className={pillar.span ?? "md:col-span-1"}
            >
              <div className="group relative h-full overflow-hidden rounded-2xl border border-ash/55 bg-gradient-to-br from-graphite/80 to-carbon/80 p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-[0_28px_60px_-34px_rgba(201,162,39,0.5)]">
                <div className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-gold/[0.07] blur-3xl transition-opacity duration-500 group-hover:bg-gold/[0.14]" />
                <span className="relative grid h-12 w-12 place-items-center rounded-xl border border-gold/25 bg-gold/[0.08] text-gold">
                  <pillar.icon className="h-5 w-5" />
                </span>
                <h3 className="relative mt-5 font-display text-lg font-semibold text-white">
                  {pillar.title}
                </h3>
                <p className="relative mt-2.5 text-[13.5px] leading-relaxed text-white/50">
                  {pillar.body}
                </p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

const STEPS = [
  {
    step: "01",
    icon: Zap,
    title: "Browse & Curate",
    body: "Explore the collection or speak to a specialist who will build a shortlist around your brief.",
  },
  {
    step: "02",
    icon: KeyRound,
    title: "Test Drive",
    body: "Feel the car on the road. Our demo fleet and closed-road routes are available on request.",
  },
  {
    step: "03",
    icon: CreditCard,
    title: "Reserve & Secure",
    body: "Agree a price, structure finance and place a fully refundable deposit in minutes.",
  },
  {
    step: "04",
    icon: Award,
    title: "Prepare & Deliver",
    body: "Full detailing, handover of a personalised service pack and white-glove delivery to your door.",
  },
];

export function ProcessSection() {
  return (
    <section className="relative overflow-hidden border-y border-ash/40 bg-carbon/50 py-24 sm:py-28">
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-20" />
      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="How It Works"
          title="From first look to first drive, in four steps"
          description="No handoffs between departments, no endless email chains. One team owns your experience from enquiry to delivery."
        />

        <div className="relative mt-16">
          <div className="absolute left-0 right-0 top-[54px] hidden h-px gold-rule lg:block" />
          <Stagger className="grid gap-8 lg:grid-cols-4" gap={0.12}>
            {STEPS.map((step) => (
              <StaggerItem key={step.step}>
                <div className="relative group text-center lg:text-left">
                  <div className="relative z-10 mx-auto flex h-[108px] w-[108px] items-center justify-center rounded-2xl border border-ash/60 bg-void transition-all duration-500 group-hover:border-gold/50 group-hover:shadow-[0_0_44px_-12px_rgba(201,162,39,0.6)] lg:mx-0">
                    <step.icon className="h-8 w-8 text-gold" />
                    <span className="absolute -right-2.5 -top-2.5 grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-gold to-champagne text-[11px] font-bold text-void">
                      {step.step}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-lg font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/50">
                    {step.body}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}

export function BrandsSection() {
  return (
    <section className="py-24 sm:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Our Partners"
          title="Nine marques, one standard of care"
          description="We are an authorised retailer for the marques below — meaning factory training, genuine parts and manufacturer warranty on every vehicle."
        />

        <Stagger className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" gap={0.06}>
          {BRANDS.map((brand) => (
            <StaggerItem key={brand.name}>
              <Link
                href={`/vehicles?brand=${encodeURIComponent(brand.name)}`}
                className="group relative flex h-full items-center justify-between overflow-hidden rounded-2xl border border-ash/55 bg-graphite/50 p-6 transition-all duration-500 hover:-translate-y-1 hover:border-gold/40"
              >
                <span
                  className="pointer-events-none absolute inset-y-0 left-0 w-1 opacity-70 transition-all duration-500 group-hover:w-1.5"
                  style={{ backgroundColor: brand.accent }}
                />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.24em] text-white/35">
                    {brand.country} · Est. {brand.founded}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-white transition-colors duration-300 group-hover:text-gold">
                    {brand.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-white/45">
                    {brand.blurb}
                  </p>
                </div>
                <span className="ml-4 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ash/60 text-white/50 transition-all duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-void">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

const TESTIMONIALS = [
  {
    quote:
      "I flew in from Dubai, signed and drove away in a 296 GTB the same afternoon. The transparency on the trade-in value was the difference.",
    name: "Khaled Al-Mansouri",
    role: "Ferrari 296 GTB owner",
    rating: 5,
  },
  {
    quote:
      "Six dealerships, one Apex. They knew the history of every car on the floor and had the GT3 in my colour, in my spec, within a week.",
    name: "Marcus Reid",
    role: "Porsche 911 GT3 owner",
    rating: 5,
  },
  {
    quote:
      "The concierge team handled registration, insurance and delivery to my address in London. Effortless from start to finish.",
    name: "Isabelle Fournier",
    role: "Bentley Continental GT owner",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section className="relative overflow-hidden border-y border-ash/40 bg-carbon/50 py-24 sm:py-28">
      <div className="pointer-events-none absolute left-1/4 top-1/3 h-80 w-80 rounded-full bg-gold/[0.06] blur-[120px]" />
      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Client Stories"
          title="Trusted by collectors across five continents"
        />

        <Stagger className="mt-14 grid gap-5 md:grid-cols-3" gap={0.1}>
          {TESTIMONIALS.map((item) => (
            <StaggerItem key={item.name}>
              <figure className="relative flex h-full flex-col rounded-2xl border border-ash/55 bg-gradient-to-br from-graphite/70 to-void/70 p-7">
                <Sparkles className="absolute right-6 top-6 h-5 w-5 text-gold/25" />
                <div className="flex gap-0.5">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-gold text-gold" />
                  ))}
                </div>
                <blockquote className="mt-5 flex-1 text-[14.5px] leading-relaxed text-white/70">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 border-t border-ash/50 pt-4">
                  <p className="font-display text-sm font-semibold text-white">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-gold/70">{item.role}</p>
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <RevealScale>
          <div className="relative overflow-hidden rounded-3xl border border-gold/25 bg-gradient-to-br from-graphite via-carbon to-void px-8 py-16 text-center sm:px-16">
            <div className="pointer-events-none absolute inset-0 grid-lines opacity-30" />
            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-[110px]" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-gold/10 blur-[110px]" />

            <div className="relative">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.3em] text-gold">
                Your next chapter starts here
              </span>
              <h2 className="mx-auto mt-5 max-w-3xl font-display text-[clamp(1.9rem,4.6vw,3.4rem)] font-bold leading-[1.05] tracking-[-0.03em] text-white">
                Book a private viewing and drive the car you&apos;ve been dreaming about
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-white/50">
                Our specialists will prepare a tailored shortlist, arrange the
                paperwork and have the keys in your hand — usually within 48 hours.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/test-drive"
                  className="btn-shine group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-8 py-3.5 text-[13px] font-bold tracking-wide text-void shadow-[0_18px_44px_-18px_rgba(201,162,39,0.85)] transition-transform duration-300 hover:scale-[1.03]"
                >
                  Book a test drive
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2.5 rounded-full border border-white/18 bg-white/[0.04] px-8 py-3.5 text-[13px] font-semibold tracking-wide text-white transition-colors duration-300 hover:border-gold/60 hover:text-gold"
                >
                  Speak to a specialist
                </Link>
              </div>
            </div>
          </div>
        </RevealScale>
      </div>
    </section>
  );
}
