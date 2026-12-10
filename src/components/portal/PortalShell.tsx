
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Car,
  ChevronRight,
  ClipboardList,
  FileText,
  Gauge,
  Globe,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessagesSquare,
  Receipt,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { cn, initials } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: React.ReactNode;
};

const NAV: Record<string, NavItem[]> = {
  customer: [
    { href: "/dashboard", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: "/dashboard/test-drives", label: "My Test Drives", icon: <Gauge className="h-4 w-4" /> },
    { href: "/dashboard/orders", label: "My Orders", icon: <ClipboardList className="h-4 w-4" /> },
    { href: "/dashboard/invoices", label: "Invoices & Bills", icon: <Receipt className="h-4 w-4" /> },
    { href: "/dashboard/profile", label: "My Profile", icon: <Users className="h-4 w-4" /> },
  ],
  staff: [
    { href: "/staff", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: "/staff/vehicles", label: "Inventory", icon: <Car className="h-4 w-4" /> },
    { href: "/staff/test-drives", label: "Test Drives", icon: <Gauge className="h-4 w-4" /> },
    { href: "/staff/orders", label: "Orders", icon: <ClipboardList className="h-4 w-4" /> },
    { href: "/staff/customers", label: "Customers", icon: <Users className="h-4 w-4" /> },
    { href: "/staff/invoices", label: "Invoices", icon: <Receipt className="h-4 w-4" /> },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: "/admin/vehicles", label: "Inventory", icon: <Car className="h-4 w-4" /> },
    { href: "/admin/test-drives", label: "Test Drives", icon: <Gauge className="h-4 w-4" /> },
    { href: "/admin/orders", label: "Orders", icon: <ClipboardList className="h-4 w-4" /> },
    { href: "/admin/users", label: "Users & Roles", icon: <UserCog className="h-4 w-4" /> },
    { href: "/admin/invoices", label: "Invoices", icon: <Receipt className="h-4 w-4" /> },
    { href: "/admin/messages", label: "Enquiries", icon: <Inbox className="h-4 w-4" /> },
  ],
};

const ROLE_LABEL: Record<string, string> = {
  admin: "Administrator Console",
  staff: "Staff Console",
  customer: "Client Portal",
};

export function PortalShell({
  role,
  user,
  children,
}: {
  role: "admin" | "staff" | "customer";
  user: { name: string; email: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const items = NAV[role];

  const handleLogout = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error("Logout request failed");
      }

      window.location.assign("/");
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
      alert("Unable to log out. Please try again.");
    }
  };

  const isActive = (href: string) =>
    href === `/${role === "customer" ? "dashboard" : role}`
      ? pathname === href
      : pathname.startsWith(href);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center justify-between border-b border-ash/45 px-5">
        <Logo />
        <button
          onClick={() => setOpen(false)}
          className="grid h-9 w-9 place-items-center rounded-lg border border-ash/60 text-white/70 lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-5 pt-5">
        <div className="rounded-xl border border-gold/25 bg-gold/[0.07] px-4 py-3">
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
            {role === "admin" ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : role === "staff" ? (
              <UserCog className="h-3.5 w-3.5" />
            ) : (
              <Users className="h-3.5 w-3.5" />
            )}
            {ROLE_LABEL[role]}
          </p>
        </div>
      </div>

      <nav className="mt-5 flex-1 space-y-1 overflow-y-auto px-3">
        {items.map((item) => {
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors",
                active
                  ? "bg-gold/[0.1] text-gold"
                  : "text-white/55 hover:bg-white/[0.04] hover:text-white",
              )}
            >
              {active && (
                <motion.span
                  layoutId="portal-nav"
                  className="absolute inset-y-1.5 left-0 w-[2.5px] rounded-full bg-gold"
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 32,
                  }}
                />
              )}

              <span
                className={
                  active
                    ? "text-gold"
                    : "text-white/40 group-hover:text-gold/70"
                }
              >
                {item.icon}
              </span>

              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-ash/45 p-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[12.5px] text-white/50 transition-colors hover:bg-white/[0.04] hover:text-white"
        >
          <Globe className="h-4 w-4 text-white/35" />
          View public site
        </Link>

        <div className="rounded-xl border border-ash/55 bg-void/45 p-3.5">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold to-[#8a6c12] text-[12px] font-bold text-void">
              {initials(user.name)}
            </span>

            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold text-white">
                {user.name}
              </p>
              <p className="truncate text-[10.5px] text-white/40">
                {user.email}
              </p>
            </div>
          </div>

          <form onSubmit={handleLogout} className="mt-3">
            <button
              type="submit"
              disabled={loggingOut}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-ash/60 py-2 text-[11.5px] font-semibold text-white/60 transition-colors hover:border-rose-400/50 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              {loggingOut ? "Signing out..." : "Sign out"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-void">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-ash/45 bg-carbon/70 backdrop-blur-xl lg:block">
        {sidebar}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-[64px] items-center justify-between border-b border-ash/45 bg-void/90 px-4 backdrop-blur-xl lg:hidden">
        <Logo compact />

        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
          {ROLE_LABEL[role]}
        </span>

        <button
          onClick={() => setOpen(true)}
          className="grid h-10 w-10 place-items-center rounded-xl border border-ash/60 text-white"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-void/80 backdrop-blur-sm lg:hidden"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 32,
              }}
              className="fixed inset-y-0 left-0 z-[60] w-[280px] border-r border-ash/50 bg-carbon lg:hidden"
            >
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="lg:pl-[264px]">
        <div className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}

export { FileText, MessagesSquare, ChevronRight };
