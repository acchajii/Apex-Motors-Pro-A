"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
  UserCog,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const DEMO_ACCOUNTS = [
  {
    role: "Administrator",
    email: "admin@apexmotors.com",
    password: "admin@123",
    icon: ShieldCheck,
    tint: "text-gold",
    ring: "border-gold/40 bg-gold/[0.08]",
    description: "Full control of inventory, users, orders and revenue.",
  },
  {
    role: "Staff",
    email: "staff@apexmotors.com",
    password: "staff@123",
    icon: UserCog,
    tint: "text-sky-300",
    ring: "border-sky-400/35 bg-sky-400/[0.08]",
    description: "Manage test drives, customers, stock and orders.",
  },
  {
    role: "Customer",
    email: "customer@apexmotors.com",
    password: "customer@123",
    icon: Users,
    tint: "text-emerald-300",
    ring: "border-emerald-400/35 bg-emerald-400/[0.08]",
    description: "Book test drives, track orders and view invoices.",
  },
];

type Mode = "login" | "register";

export function AuthForms() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (
    credentials: { email: string; password: string },
    extra?: Record<string, string>,
  ) => {
    setLoading(true);
    setError(null);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...credentials, ...extra }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(payload.error ?? "Something went wrong. Please try again.");
        return;
      }
      router.push(next || payload.data.redirect || "/dashboard");
      router.refresh();
    } catch {
      setError("Network error — please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    setMode("login");
    setEmail(account.email);
    setPassword(account.password);
    setError(null);
    void submit({ email: account.email, password: account.password });
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
      {/* Form */}
      <div className="order-2 lg:order-1">
        <div className="flex gap-1 rounded-xl border border-ash/55 bg-void/60 p-1">
          {(["login", "register"] as Mode[]).map((item) => (
            <button
              key={item}
              onClick={() => {
                setMode(item);
                setError(null);
              }}
              className={cn(
                "relative flex-1 rounded-lg px-4 py-2.5 text-[12.5px] font-semibold tracking-wide transition-colors",
                mode === item ? "text-void" : "text-white/55 hover:text-white",
              )}
            >
              {mode === item && (
                <motion.span
                  layoutId="auth-tab"
                  className="absolute inset-0 rounded-lg bg-gradient-to-r from-gold to-champagne"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative">
                {item === "login" ? "Sign in" : "Create account"}
              </span>
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit({ email, password }, {
              name,
              phone,
              city,
              country,
            });
          }}
          className="mt-7 space-y-4"
        >
          <AnimatePresence initial={false}>
            {mode === "register" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <Field
                  label="Full name"
                  icon={<User className="h-4 w-4" />}
                  value={name}
                  onChange={setName}
                  placeholder="Jordan Ellis"
                  required
                />
              </motion.div>
            )}
          </AnimatePresence>

          <Field
            label="Email address"
            icon={<Mail className="h-4 w-4" />}
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="you@example.com"
            required
          />

          <Field
            label="Password"
            icon={<Lock className="h-4 w-4" />}
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="••••••••"
            required
            minLength={6}
          />

          <AnimatePresence initial={false}>
            {mode === "register" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="grid gap-4 overflow-hidden sm:grid-cols-2"
              >
                <Field
                  label="Phone"
                  icon={<User className="h-4 w-4" />}
                  value={phone}
                  onChange={setPhone}
                  placeholder="+1 415 555 0100"
                />
                <Field
                  label="City"
                  icon={<User className="h-4 w-4" />}
                  value={city}
                  onChange={setCity}
                  placeholder="San Francisco"
                />
                <Field
                  label="Country"
                  icon={<User className="h-4 w-4" />}
                  value={country}
                  onChange={setCountry}
                  placeholder="USA"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[12.5px] text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-shine group flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-6 py-3.5 text-[13px] font-bold tracking-wide text-void transition-transform duration-300 hover:scale-[1.015] disabled:opacity-60 disabled:hover:scale-100"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {mode === "login" ? "Signing in…" : "Creating account…"}
              </>
            ) : (
              <>
                {mode === "login" ? "Sign in to Apex Motors" : "Create my account"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>

          {mode === "login" && (
            <p className="text-center text-[12px] text-white/35">
              New to Apex?{" "}
              <button
                type="button"
                onClick={() => setMode("register")}
                className="font-semibold text-gold transition-colors hover:text-champagne"
              >
                Create a customer account
              </button>
            </p>
          )}
        </form>
      </div>

      {/* Demo accounts */}
      <div className="order-1 lg:order-2">
        <div className="rounded-3xl border border-ash/55 bg-gradient-to-b from-graphite/80 to-carbon/90 p-7">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.26em] text-gold">
            Three portals, one platform
          </p>
          <h3 className="mt-3 font-display text-xl font-semibold text-white">
            Choose a demo access level
          </h3>
          <p className="mt-2 text-[13px] leading-relaxed text-white/45">
            Tap any role below to sign in instantly with pre-filled
            credentials — no typing required.
          </p>

          <div className="mt-6 space-y-3">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.role}
                onClick={() => quickFill(account)}
                disabled={loading}
                className="group flex w-full items-start gap-3.5 rounded-2xl border border-ash/55 bg-void/45 p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/40 hover:bg-void/70 disabled:opacity-60"
              >
                <span
                  className={cn(
                    "grid h-10 w-10 shrink-0 place-items-center rounded-xl border",
                    account.ring,
                    account.tint,
                  )}
                >
                  <account.icon className="h-4.5 w-4.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="text-[13.5px] font-semibold text-white">
                      {account.role}
                    </span>
                    <span className="rounded border border-ash/60 px-1.5 py-0.5 text-[9.5px] uppercase tracking-[0.14em] text-white/40">
                      {account.role === "Administrator"
                        ? "Admin"
                        : account.role}
                    </span>
                  </span>
                  <span className="mt-1 block text-[11.5px] text-white/40">
                    {account.description}
                  </span>
                  <span className="mt-1.5 block font-mono text-[10.5px] text-gold/70">
                    {account.email} · {account.password}
                  </span>
                </span>
                <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-white/25 transition-all group-hover:translate-x-1 group-hover:text-gold" />
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-ash/45 bg-void/40 px-4 py-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold/70" />
            <p className="text-[11.5px] leading-relaxed text-white/40">
              Sessions are secured with signed, httpOnly cookies and every
              account is protected with bcrypt-hashed credentials.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  icon,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
  minLength,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <label className="block">
      <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/40">
        {label}
      </span>
      <span className="relative mt-2 block">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30">
          {icon}
        </span>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          className="w-full rounded-xl border border-ash/60 bg-void/60 py-3 pl-10 pr-3.5 text-[13.5px] text-white placeholder:text-white/25 transition-colors focus:border-gold/50 focus:outline-none"
        />
      </span>
    </label>
  );
}
