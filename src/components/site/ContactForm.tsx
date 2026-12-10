"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Send,
  User,
} from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus("loading");
    setError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(payload.error ?? "We could not send your message.");
        setStatus("error");
        return;
      }
      setStatus("done");
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch {
      setError("Network error — please try again.");
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl border border-emerald-500/30 bg-emerald-500/[0.07] p-10 text-center"
      >
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-300">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h3 className="mt-6 font-display text-2xl font-semibold text-white">
          Message received
        </h3>
        <p className="mx-auto mt-3 max-w-sm text-[14px] leading-relaxed text-white/55">
          A specialist will respond within one business hour. For anything
          urgent, call us on +1 (415) 555-0100.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-7 rounded-full border border-white/15 px-6 py-3 text-[12.5px] font-semibold text-white/70 transition-colors hover:border-gold/50 hover:text-gold"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-ash/55 bg-gradient-to-b from-graphite/85 to-carbon/90 p-7 sm:p-9"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/[0.12] text-gold">
          <MessageSquare className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-display text-xl font-semibold text-white">
            Send us a message
          </h3>
          <p className="text-[12.5px] text-white/45">
            We answer every enquiry personally.
          </p>
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        <Input
          label="Full name"
          icon={<User className="h-4 w-4" />}
          value={name}
          onChange={setName}
          placeholder="Jordan Ellis"
          required
        />
        <Input
          label="Email address"
          icon={<Mail className="h-4 w-4" />}
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          required
        />
        <Input
          label="Phone (optional)"
          icon={<Phone className="h-4 w-4" />}
          value={phone}
          onChange={setPhone}
          placeholder="+1 415 555 0100"
        />
        <Input
          label="Subject"
          icon={<MessageSquare className="h-4 w-4" />}
          value={subject}
          onChange={setSubject}
          placeholder="Trade-in valuation"
          required
        />
      </div>

      <label className="mt-4 block">
        <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/40">
          Message
        </span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={6}
          required
          minLength={10}
          placeholder="Tell us what you are looking for…"
          className="mt-2.5 w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-3 text-[13.5px] text-white placeholder:text-white/25 focus:border-gold/50 focus:outline-none"
        />
      </label>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[12.5px] text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <button
        type="submit"
        disabled={status === "loading"}
        className="btn-shine mt-6 flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-6 py-3.5 text-[13px] font-bold tracking-wide text-void transition-transform duration-300 hover:scale-[1.015] disabled:opacity-60 disabled:hover:scale-100"
      >
        {status === "loading" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending…
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send message
          </>
        )}
      </button>
    </form>
  );
}

function Input({
  label,
  icon,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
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
          className="w-full rounded-xl border border-ash/60 bg-void/60 py-3 pl-10 pr-3.5 text-[13.5px] text-white placeholder:text-white/25 focus:border-gold/50 focus:outline-none"
        />
      </span>
    </label>
  );
}
