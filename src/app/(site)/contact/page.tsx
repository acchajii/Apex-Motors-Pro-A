import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/ui/Reveal";
import { IMG } from "@/lib/catalog";

export const metadata = {
  title: "Contact",
  description:
    "Talk to the Apex Motors concierge team — showroom visits, trade-ins, finance and worldwide delivery.",
};

const CARDS = [
  {
    icon: MapPin,
    label: "Showroom",
    value: "1 Apex Boulevard, Marina District, San Francisco, CA 94111",
    href: "https://maps.google.com/?q=Marina+District+San+Francisco",
  },
  {
    icon: Phone,
    label: "Concierge",
    value: "+1 (415) 555-0100",
    href: "tel:+14155550100",
  },
  {
    icon: Mail,
    label: "Email",
    value: "concierge@apexmotors.com",
    href: "mailto:concierge@apexmotors.com",
  },
  {
    icon: Clock,
    label: "Opening hours",
    value: "Mon–Sat 09:00–19:00 · Sun by appointment",
    href: "#",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Get in touch"
        title="Let us start a conversation"
        description="Whether you are buying your first performance car or adding to a collection, our concierge team will guide you without pressure."
        image={IMG.showroom}
      />

      <section className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <ContactForm />
          </Reveal>

          <Reveal delay={0.12}>
            <div className="space-y-4">
              {CARDS.map((card) => (
                <a
                  key={card.label}
                  href={card.href}
                  className="group flex items-start gap-4 rounded-2xl border border-ash/55 bg-gradient-to-br from-graphite/70 to-carbon/80 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/40"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-gold/25 bg-gold/[0.08] text-gold">
                    <card.icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/40">
                      {card.label}
                    </span>
                    <span className="mt-1.5 block text-[13.5px] leading-relaxed text-white/75 transition-colors group-hover:text-white">
                      {card.value}
                    </span>
                  </span>
                </a>
              ))}

              <div className="relative overflow-hidden rounded-2xl border border-ash/55">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/showroom-interior.jpg"
                  alt="Apex Motors showroom"
                  className="h-56 w-full object-cover opacity-70"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-void via-void/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="font-display text-lg font-semibold text-white">
                    Visit the showroom
                  </p>
                  <p className="mt-1 text-[12.5px] text-white/60">
                    Valet parking and private viewing rooms available.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
