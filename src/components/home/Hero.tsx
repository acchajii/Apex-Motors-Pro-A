"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  Gauge,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CountUp } from "@/components/ui/CountUp";
import { IMG } from "@/lib/catalog";

const WORDS = ["Luxury", "without", "compromise."];

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-void"
    >
      {/* Background image with parallax */}
      <motion.div
        style={{ y: imageY, scale: imageScale }}
        className="absolute inset-0 -z-20"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={IMG.hero}
          alt="Apex Motors showroom at night"
          className="h-full w-full object-cover"
        />
      </motion.div>

      {/* Layered overlays */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_75%_35%,rgba(201,162,39,0.16)_0%,transparent_55%)]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-void via-void/85 to-void/30" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-void via-transparent to-void/75" />
      <div className="grid-lines absolute inset-0 -z-10 opacity-[0.25]" />
      <div className="noise absolute inset-0 -z-10" />

      {/* Animated light sweep */}
      <motion.div
        className="pointer-events-none absolute -top-1/3 left-1/4 -z-10 h-[70vh] w-[46rem] rounded-full bg-gold/10 blur-[130px]"
        animate={{ x: ["-12%", "14%", "-12%"], opacity: [0.35, 0.75, 0.35] }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative mx-auto w-full max-w-[1400px] px-5 pt-28 pb-24 sm:px-8"
      >
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="inline-flex items-center gap-2.5 rounded-full border border-gold/30 bg-gold/[0.07] px-4 py-1.5 backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne">
              Authorised Luxury & Performance Retailer
            </span>
          </motion.div>

          <h1 className="mt-7 font-display text-[clamp(2.7rem,8.2vw,6.4rem)] font-bold leading-[0.95] tracking-[-0.035em] text-white">
            {WORDS.map((word, index) => (
              <span key={word} className="inline-block overflow-hidden pb-1 pr-[0.22em]">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 1,
                    delay: 0.15 + index * 0.11,
                    ease: EASE,
                  }}
                  className={index === WORDS.length - 1 ? "gold-text inline-block" : "inline-block"}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
            className="mt-7 max-w-xl text-[15px] leading-relaxed text-white/60 sm:text-base"
          >
            From Aston Martin to Ferrari, BMW to Bentley — Apex Motors curates,
            certifies and delivers the world&apos;s most desirable cars, backed by
            a private-client experience built entirely around you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.62, ease: EASE }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <Link
              href="/vehicles"
              className="btn-shine group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-7 py-3.5 text-[13px] font-bold tracking-wide text-void shadow-[0_18px_44px_-18px_rgba(201,162,39,0.85)] transition-transform duration-300 hover:scale-[1.035]"
            >
              Explore Inventory
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/test-drive"
              className="inline-flex items-center gap-2.5 rounded-full border border-white/18 bg-white/[0.04] px-7 py-3.5 text-[13px] font-semibold tracking-wide text-white backdrop-blur transition-colors duration-300 hover:border-gold/60 hover:text-gold"
            >
              <CalendarCheck className="h-4 w-4" />
              Book a Test Drive
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.78, ease: EASE }}
            className="mt-14 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-6 border-t border-white/10 pt-8 sm:grid-cols-4"
          >
            <HeroStat value={16} suffix="+" label="Curated vehicles" />
            <HeroStat value={9} label="Marque partners" />
            <HeroStat value={4200} suffix="+" label="Deliveries / year" />
            <HeroStat value={98} suffix="%" label="Client retention" />
          </motion.div>
        </div>

        {/* Floating spec card */}
        <motion.div
          initial={{ opacity: 0, x: 40, rotate: 4 }}
          animate={{ opacity: 1, x: 0, rotate: 2 }}
          transition={{ duration: 1, delay: 0.9, ease: EASE }}
          className="absolute right-10 top-1/2 hidden w-64 -translate-y-1/2 rounded-2xl border border-white/12 bg-void/65 p-5 backdrop-blur-xl xl:block"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-gold to-[#8a6c12] text-void">
              <Gauge className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">
                Flagship stock
              </p>
              <p className="font-display text-sm font-semibold text-white">
                631 PS · V10
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <MiniBar label="Performance" value={98} />
            <MiniBar label="Exclusivity" value={92} />
            <MiniBar label="Ownership" value={96} />
          </div>
          <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3 text-[10.5px] text-white/45">
            <ShieldCheck className="h-3.5 w-3.5 text-gold" />
            Fully certified · 24 month warranty
          </div>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        style={{ opacity: contentOpacity }}
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
      >
        <span className="text-[9.5px] uppercase tracking-[0.3em] text-white/35">
          Scroll
        </span>
        <motion.span
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
          className="text-gold/70"
        >
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </motion.div>
    </section>
  );
}

function HeroStat({
  value,
  suffix = "",
  label,
}: {
  value: number;
  suffix?: string;
  label: string;
}) {
  return (
    <div>
      <p className="font-display text-2xl font-bold text-white sm:text-3xl">
        <CountUp to={value} suffix={suffix} />
      </p>
      <p className="mt-1 text-[10.5px] uppercase tracking-[0.18em] text-white/40">
        {label}
      </p>
    </div>
  );
}

function MiniBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[10px] text-white/45">
        <span>{label}</span>
        <span className="text-gold">{value}</span>
      </div>
      <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.3, ease: EASE }}
          className="h-full rounded-full bg-gradient-to-r from-gold to-champagne"
        />
      </div>
    </div>
  );
}
