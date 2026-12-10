"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CalendarCheck,
  Check,
  CreditCard,
  Landmark,
  Loader2,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { formatCurrency, formatCurrencyExact, money } from "@/lib/utils";

const METHODS = [
  {
    id: "full",
    label: "Full Payment",
    hint: "Pay the entire amount upfront",
    icon: Banknote,
  },
  {
    id: "loan",
    label: "Auto Loan",
    hint: "Classic amortised finance",
    icon: Landmark,
  },
  {
    id: "emi",
    label: "EMI / Installments",
    hint: "Monthly instalments over time",
    icon: Wallet,
  },
  {
    id: "card",
    label: "Credit / Debit Card",
    hint: "Secure card payment",
    icon: CreditCard,
  },
  {
    id: "bank_transfer",
    label: "Bank Transfer",
    hint: "Wire transfer to our account",
    icon: BadgeCheck,
  },
] as const;

type MethodId = (typeof METHODS)[number]["id"];

export function PurchasePanel({
  vehicleId,
  slug,
  price,
  stock,
  status,
  isLoggedIn,
  variant,
}: {
  vehicleId: number;
  slug: string;
  price: number;
  stock: number;
  status: string;
  isLoggedIn: boolean;
  variant: string;
}) {
  const router = useRouter();
  const [method, setMethod] = useState<MethodId>("loan");
  const [downPayment, setDownPayment] = useState(Math.round(price * 0.2));
  const [term, setTerm] = useState(60);
  const [apr, setApr] = useState(6.9);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const monthly = useMemo(() => {
    const principal = Math.max(price - downPayment, 0);
    if (principal <= 0) return 0;
    const r = apr / 100 / 12;
    if (r === 0) return principal / term;
    return money((principal * r) / (1 - Math.pow(1 + r, -term)));
  }, [price, downPayment, term, apr]);

  const totalPayable = useMemo(
    () => money(monthly * term + downPayment),
    [monthly, term, downPayment],
  );

  const financed = method === "loan" || method === "emi";

  const reserve = async () => {
    if (!isLoggedIn) {
      router.push(`/login?next=/vehicles/${slug}`);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId,
          method,
          deposit: method === "full" ? price : Math.min(downPayment, price),
          taxRate: 18,
          discount: 0,
          notes,
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(payload.error ?? "We could not complete the reservation.");
        return;
      }
      router.push(`/dashboard/orders/${payload.data.order.id}`);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const available = status === "available" || status === "reserved";

  return (
    <>
      <div className="rounded-3xl border border-ash/55 bg-gradient-to-b from-graphite/80 to-carbon/90 p-6 shadow-[0_28px_70px_-40px_rgba(0,0,0,0.95)] sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-white/40">
              Asking price
            </p>
            <p className="mt-1.5 font-display text-[clamp(1.8rem,4vw,2.5rem)] font-bold leading-none gold-text">
              {formatCurrency(price)}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] ring-1 ${
              status === "available"
                ? "bg-emerald-500/12 text-emerald-300 ring-emerald-500/25"
                : status === "reserved"
                  ? "bg-amber-500/12 text-amber-300 ring-amber-500/25"
                  : status === "sold"
                    ? "bg-rose-500/12 text-rose-300 ring-rose-500/25"
                    : "bg-sky-500/12 text-sky-300 ring-sky-500/25"
            }`}
          >
            {status}
          </span>
        </div>

        <p className="mt-2 text-[12px] text-white/40">
          {stock} unit{stock === 1 ? "" : "s"} in stock · {variant}
        </p>

        {/* Payment types */}
        <div className="mt-7">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-white/40">
            Payment type
          </p>
          <div className="mt-3 space-y-2">
            {METHODS.map((item) => {
              const active = method === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setMethod(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all duration-300 ${
                    active
                      ? "border-gold/60 bg-gold/[0.08] shadow-[0_0_28px_-16px_rgba(201,162,39,0.8)]"
                      : "border-ash/55 bg-void/40 hover:border-ash hover:bg-void/70"
                  }`}
                >
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
                      active ? "bg-gold text-void" : "bg-white/[0.05] text-white/50"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-[13px] font-semibold ${
                        active ? "text-white" : "text-white/75"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="block text-[11px] text-white/40">{item.hint}</span>
                  </span>
                  <span
                    className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                      active ? "border-gold bg-gold" : "border-ash"
                    }`}
                  >
                    {active && <Check className="h-2.5 w-2.5 text-void" strokeWidth={4} />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Finance calculator */}
        <AnimatePresence initial={false}>
          {financed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-6 space-y-5 rounded-2xl border border-ash/50 bg-void/45 p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
                      Down payment
                    </label>
                    <span className="text-[13px] font-semibold text-gold">
                      {formatCurrency(downPayment)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.round(price * 0.8)}
                    step={1000}
                    value={downPayment}
                    onChange={(e) => setDownPayment(Number(e.target.value))}
                    className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ash accent-[#c9a227]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
                      Term
                    </label>
                    <span className="text-[13px] font-semibold text-gold">{term} months</span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={96}
                    step={12}
                    value={term}
                    onChange={(e) => setTerm(Number(e.target.value))}
                    className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ash accent-[#c9a227]"
                  />
                  <div className="mt-2 flex justify-between text-[10.5px] text-white/30">
                    <span>12 mo</span>
                    <span>96 mo</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
                      APR
                    </label>
                    <span className="text-[13px] font-semibold text-gold">{apr.toFixed(2)}%</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={18}
                    step={0.1}
                    value={apr}
                    onChange={(e) => setApr(Number(e.target.value))}
                    className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ash accent-[#c9a227]"
                  />
                </div>

                <div className="rounded-xl border border-gold/25 bg-gold/[0.07] p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-white/50">
                      Monthly payment
                    </span>
                    <span className="font-display text-2xl font-bold text-gold">
                      {formatCurrencyExact(monthly)}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between border-t border-gold/15 pt-2.5 text-[11.5px] text-white/45">
                    <span>Total payable</span>
                    <span className="font-semibold text-white/80">
                      {formatCurrencyExact(totalPayable)}
                    </span>
                  </div>
                  <p className="mt-2 text-[10.5px] leading-relaxed text-white/30">
                    Indicative only. Subject to status, credit approval and final
                    manufacturer pricing.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CTAs */}
        <div className="mt-7 space-y-2.5">
          <button
            onClick={() => (available ? setOpen(true) : router.push("/contact"))}
            disabled={!available}
            className="btn-shine group flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-6 py-3.5 text-[13px] font-bold tracking-wide text-void transition-transform duration-300 hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
          >
            {available ? "Reserve this vehicle" : "Enquire about this vehicle"}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>

          <a
            href={`/test-drive?vehicle=${vehicleId}`}
            className="flex w-full items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/[0.03] px-6 py-3.5 text-[13px] font-semibold tracking-wide text-white transition-colors duration-300 hover:border-gold/60 hover:text-gold"
          >
            <CalendarCheck className="h-4 w-4" />
            Book a test drive
          </a>
        </div>

        <ul className="mt-6 space-y-2.5 border-t border-ash/50 pt-5">
          {[
            { icon: ShieldCheck, text: "24-month Apex Assurance warranty included" },
            { icon: BadgeCheck, text: "240-point certification & 3-month report" },
            { icon: Check, text: "Free nationwide delivery or collection" },
          ].map((item) => (
            <li key={item.text} className="flex items-center gap-2.5 text-[12px] text-white/50">
              <item.icon className="h-3.5 w-3.5 shrink-0 text-gold" />
              {item.text}
            </li>
          ))}
        </ul>
      </div>

      {/* Reservation modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-void/85 p-4 backdrop-blur-md"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 26, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 26, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-3xl border border-ash/60 bg-carbon shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-ash/50 p-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-gold">
                    Secure your allocation
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-white">
                    Reserve {variant}
                  </h3>
                  <p className="mt-1 text-[12.5px] text-white/45">
                    A fully refundable deposit secures the vehicle for 7 days.
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-ash/60 text-white/60 transition-colors hover:border-rose-400/60 hover:text-rose-300"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 p-6">
                <div className="rounded-xl border border-ash/55 bg-void/50 p-4">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="text-white/50">Vehicle price</span>
                    <span className="font-semibold text-white">
                      {formatCurrencyExact(price)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[12.5px]">
                    <span className="text-white/50">Payment method</span>
                    <span className="font-semibold text-gold">
                      {METHODS.find((m) => m.id === method)?.label}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[12.5px]">
                    <span className="text-white/50">Deposit today</span>
                    <span className="font-semibold text-gold">
                      {formatCurrencyExact(
                        method === "full" ? price : Math.min(downPayment, price),
                      )}
                    </span>
                  </div>
                  {financed && (
                    <div className="mt-2 flex items-center justify-between border-t border-ash/50 pt-2 text-[12.5px]">
                      <span className="text-white/50">Monthly instalment</span>
                      <span className="font-semibold text-white">
                        {formatCurrencyExact(monthly)} × {term}
                      </span>
                    </div>
                  )}
                </div>

                <label className="block">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/40">
                    Notes for your specialist (optional)
                  </span>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    placeholder="Trade-in details, preferred handover city, specification changes…"
                    className="mt-2 w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-2.5 text-[13px] text-white placeholder:text-white/25 focus:border-gold/50 focus:outline-none"
                  />
                </label>

                {error && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[12.5px] text-rose-200">
                    {error}
                  </p>
                )}

                <button
                  onClick={reserve}
                  disabled={submitting}
                  className="btn-shine flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-6 py-3.5 text-[13px] font-bold tracking-wide text-void disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing reservation…
                    </>
                  ) : (
                    <>
                      Confirm reservation & generate bill
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <p className="text-center text-[10.5px] text-white/30">
                  A bill (invoice) is generated instantly and available in your portal.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
