import Link from "next/link";
import { ArrowRight, Compass, Gem, HeartHandshake, Target } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";

export const metadata = {
  title: "About Apex Motors",
  description:
    "Apex Motors is a luxury and performance dealership built on certified stock, transparent pricing and a private-client experience.",
};

const TIMELINE = [
  {
    year: "2009",
    title: "A single showroom on the Marina",
    body: "Apex Motors opens with four cars and one conviction: performance cars deserve a dealership that behaves like a concierge, not a used-car lot.",
  },
  {
    year: "2014",
    title: "Authorised Aston Martin franchise",
    body: "The first manufacturer partnership lands, bringing factory warranty, genuine parts and technician training under one roof.",
  },
  {
    year: "2019",
    title: "The certification centre opens",
    body: "Our 240-point inspection facility becomes the industry benchmark — every car, factory-fresh or pre-owned, passes before it is displayed.",
  },
  {
    year: "2023",
    title: "Worldwide delivery",
    body: "White-glove shipping extends to 38 countries, with in-house logistics, registration and export handled entirely by our team.",
  },
  {
    year: "Today",
    title: "Sixteen marques, 4,200 deliveries a year",
    body: "Over 98% of our clients return or refer — the number we are proudest of, and the one we work hardest to protect.",
  },
];

const VALUES = [
  {
    icon: Gem,
    title: "Uncompromised condition",
    body: "We turn away cars we cannot stand behind. Every vehicle is dismantled, measured and rebuilt if necessary before it is displayed.",
  },
  {
    icon: Compass,
    title: "Radical transparency",
    body: "Price, history, condition and ownership costs are published in full. There is no negotiation theatre and no surprise fees.",
  },
  {
    icon: HeartHandshake,
    title: "Long-term relationships",
    body: "The majority of our business comes from past clients and their referrals. We are measured in decades, not quarters.",
  },
  {
    icon: Target,
    title: "Precision in the details",
    body: "From the handover folder to the delivery route, the small things are handled with the same care as the engineering.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Our story"
        title="Built by people who love these cars"
        description="Apex Motors was founded on a simple frustration: buying a serious car should not feel like a negotiation. So we built the dealership we wanted to visit."
        image="/images/hero-showroom.jpg"
      />

      {/* Stats */}
      <section className="border-b border-ash/40 bg-carbon/50">
        <div className="mx-auto grid max-w-[1400px] gap-8 px-5 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {[
            { value: 2009, label: "Established", suffix: "" },
            { value: 4200, label: "Deliveries per year", suffix: "+" },
            { value: 38, label: "Countries served", suffix: "" },
            { value: 98, label: "Client retention", suffix: "%" },
          ].map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.08}>
              <div className="text-center lg:text-left">
                <p className="font-display text-[clamp(2rem,4.4vw,3.2rem)] font-bold leading-none gold-text">
                  <CountUp to={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-3 text-[11.5px] uppercase tracking-[0.18em] text-white/40">
                  {stat.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section className="py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <div className="grid gap-14 lg:grid-cols-[1fr_1.6fr]">
            <div>
              <Reveal>
                <span className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.3em] text-gold">
                  <span className="h-px w-7 bg-gold/50" />
                  Our journey
                </span>
              </Reveal>
              <Reveal delay={0.08}>
                <h2 className="mt-4 font-display text-[clamp(1.9rem,4.2vw,3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white">
                  Fifteen years of getting it right
                </h2>
              </Reveal>
              <Reveal delay={0.16}>
                <p className="mt-5 text-[15px] leading-relaxed text-white/50">
                  We have grown carefully — adding marques only when we can serve
                  them properly, and turning away demand we cannot properly
                  serve. That is how a showroom stays special.
                </p>
              </Reveal>
              <Reveal delay={0.24}>
                <Link
                  href="/vehicles"
                  className="btn-shine mt-8 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-7 py-3.5 text-[13px] font-bold tracking-wide text-void"
                >
                  Explore the collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Reveal>
            </div>

            <div className="relative">
              <div className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px bg-gradient-to-b from-gold/60 via-gold/25 to-transparent" />
              <Stagger className="space-y-8">
                {TIMELINE.map((item) => (
                  <StaggerItem key={item.year}>
                    <div className="relative pl-10">
                      <span className="absolute left-0 top-1.5 grid h-[15px] w-[15px] place-items-center rounded-full border-2 border-gold bg-void">
                        <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                      </span>
                      <p className="font-display text-[13px] font-bold tracking-[0.2em] text-gold">
                        {item.year}
                      </p>
                      <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-white/50">
                        {item.body}
                      </p>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-y border-ash/40 bg-carbon/50 py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.3em] text-gold">
                <span className="h-px w-7 bg-gold/50" />
                What we stand for
              </span>
              <h2 className="mt-4 font-display text-[clamp(1.9rem,4.2vw,3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white">
                Four principles, no exceptions
              </h2>
            </div>
          </Reveal>

          <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => (
              <StaggerItem key={value.title}>
                <div className="group h-full rounded-2xl border border-ash/55 bg-gradient-to-b from-graphite/80 to-carbon/85 p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/40">
                  <span className="grid h-12 w-12 place-items-center rounded-xl border border-gold/25 bg-gold/[0.08] text-gold">
                    <value.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-[17px] font-semibold text-white">
                    {value.title}
                  </h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-white/50">
                    {value.body}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}
