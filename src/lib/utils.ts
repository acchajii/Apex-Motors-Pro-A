import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function formatCurrency(value: number | string | null | undefined) {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);
}

export function formatCurrencyExact(value: number | string | null | undefined) {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(n) ? n : 0);
}

export function formatNumber(value: number | string | null | undefined) {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat("en-US").format(Number.isFinite(n) ? n : 0);
}

export function formatDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value: Date | string | null | undefined) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeAgo(value: Date | string | null | undefined) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(d);
}

/** Round a currency value to 2 decimals, avoiding float drift. */
export function money(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

export function serialCode(prefix: string) {
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `${prefix}-${stamp}${rand}`;
}

export function titleCase(value: string) {
  return value
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  full: "Full Payment",
  loan: "Auto Loan",
  card: "Credit / Debit Card",
  bank_transfer: "Bank Transfer",
  emi: "EMI / Installments",
};

export const STATUS_STYLES: Record<string, string> = {
  available: "bg-emerald-500/12 text-emerald-300 ring-emerald-500/25",
  reserved: "bg-amber-500/12 text-amber-300 ring-amber-500/25",
  sold: "bg-rose-500/12 text-rose-300 ring-rose-500/25",
  incoming: "bg-sky-500/12 text-sky-300 ring-sky-500/25",
  pending: "bg-amber-500/12 text-amber-300 ring-amber-500/25",
  confirmed: "bg-sky-500/12 text-sky-300 ring-sky-500/25",
  completed: "bg-emerald-500/12 text-emerald-300 ring-emerald-500/25",
  delivered: "bg-emerald-500/12 text-emerald-300 ring-emerald-500/25",
  processing: "bg-indigo-500/12 text-indigo-300 ring-indigo-500/25",
  cancelled: "bg-rose-500/12 text-rose-300 ring-rose-500/25",
  paid: "bg-emerald-500/12 text-emerald-300 ring-emerald-500/25",
  issued: "bg-sky-500/12 text-sky-300 ring-sky-500/25",
  overdue: "bg-rose-500/12 text-rose-300 ring-rose-500/25",
  void: "bg-zinc-500/12 text-zinc-300 ring-zinc-500/25",
  failed: "bg-rose-500/12 text-rose-300 ring-rose-500/25",
  refunded: "bg-zinc-500/12 text-zinc-300 ring-zinc-500/25",
};
