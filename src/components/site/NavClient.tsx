
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User as UserIcon,
  X,
} from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { cn, initials } from "@/lib/utils";

export type NavUser = {
  name: string;
  email: string;
  role: "admin" | "staff" | "customer";
} | null;

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/vehicles", label: "Inventory" },
  { href: "/brands", label: "Brands" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const ROLE_HOME: Record<string, string> = {
  admin: "/admin",
  staff: "/staff",
  customer: "/dashboard",
};

export function NavClient({ user }: { user: NavUser }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [pathname]);

  const handleLogout = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        alert("Logout failed. Please try again.");
        return;
      }

      window.location.assign("/");
    } catch {
      alert("Something went wrong. Please try again.");
    }
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled
            ? "glass shadow-[0_10px_40px_-24px_rgba(0,0,0,0.9)]"
            : "bg-transparent",
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-8">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-lg px-3.5 py-2 text-[13px] font-medium tracking-wide transition-colors",
                  isActive(link.href)
                    ? "text-gold"
                    : "text-white/70 hover:text-white",
                )}
              >
                {link.label}
                {isActive(link.href) && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-transparent via-gold to-transparent"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 32,
                    }}
                  />
                )}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/test-drive"
              className="btn-shine hidden items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-[12px] font-semibold tracking-wide text-champagne transition-colors hover:bg-gold hover:text-void sm:inline-flex"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              Book Test Drive
            </Link>

            {user ? (
              <div className="relative hidden lg:block">
                <button
                  onClick={() => setMenu((v) => !v)}
                  className="flex items-center gap-2.5 rounded-full border border-ash/70 bg-white/[0.03] py-1.5 pl-1.5 pr-3 transition-colors hover:border-gold/50"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-gold to-[#8a6c12] text-[11px] font-bold text-void">
                    {initials(user.name)}
                  </span>
                  <span className="flex flex-col items-start leading-none">
                    <span className="max-w-[110px] truncate text-[12px] font-semibold text-white">
                      {user.name.split(" ")[0]}
                    </span>
                    <span className="mt-0.5 text-[9px] uppercase tracking-[0.16em] text-gold/80">
                      {user.role}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-white/50 transition-transform",
                      menu && "rotate-180",
                    )}
                  />
                </button>

                <AnimatePresence>
                  {menu && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.97 }}
                      transition={{ duration: 0.18 }}
                      className="glass absolute right-0 top-[calc(100%+10px)] w-60 overflow-hidden rounded-xl p-1.5 shadow-2xl"
                    >
                      <div className="border-b border-ash/50 px-3 py-2.5">
                        <p className="truncate text-[13px] font-semibold text-white">
                          {user.name}
                        </p>
                        <p className="truncate text-[11px] text-white/45">
                          {user.email}
                        </p>
                      </div>

                      <MenuLink
                        href={ROLE_HOME[user.role]}
                        icon={<LayoutDashboard className="h-3.5 w-3.5" />}
                        label="Dashboard"
                        onClick={() => setMenu(false)}
                      />

                      <MenuLink
                        href="/dashboard/profile"
                        icon={<UserIcon className="h-3.5 w-3.5" />}
                        label="My Profile"
                        onClick={() => setMenu(false)}
                      />

                      {user.role === "admin" && (
                        <MenuLink
                          href="/admin/users"
                          icon={<ShieldCheck className="h-3.5 w-3.5" />}
                          label="Manage Users"
                          onClick={() => setMenu(false)}
                        />
                      )}

                      <form
                        onSubmit={handleLogout}
                        className="mt-1 border-t border-ash/50 pt-1"
                      >
                        <button
                          type="submit"
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[12.5px] text-rose-300 transition-colors hover:bg-rose-500/10"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          Sign out
                        </button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden rounded-full border border-ash/70 px-4 py-2 text-[12px] font-semibold tracking-wide text-white/85 transition-colors hover:border-gold/60 hover:text-gold lg:block"
              >
                Sign in
              </Link>
            )}

            <button
              onClick={() => setOpen((v) => !v)}
              className="grid h-10 w-10 place-items-center rounded-xl border border-ash/70 bg-white/[0.03] text-white lg:hidden"
              aria-label="Toggle navigation"
            >
              {open ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-void/80 backdrop-blur-sm lg:hidden"
            />

            <motion.nav
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 32 }}
              className="fixed right-0 top-0 z-50 flex h-full w-[82%] max-w-sm flex-col border-l border-ash/60 bg-carbon px-6 pb-8 pt-6 lg:hidden"
            >
              <div className="flex items-center justify-between">
                <Logo />
                <button
                  onClick={() => setOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-ash/70 text-white/70"
                  aria-label="Close navigation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-10 flex flex-col gap-1">
                {LINKS.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 * i + 0.05 }}
                  >
                    <Link
                      href={link.href}
                      className={cn(
                        "block border-b border-ash/40 py-3.5 font-display text-lg tracking-wide transition-colors",
                        isActive(link.href)
                          ? "text-gold"
                          : "text-white/80",
                      )}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </div>

              <Link
                href="/test-drive"
                className="btn-shine mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold to-champagne px-5 py-3 text-[13px] font-bold tracking-wide text-void"
              >
                <CalendarCheck className="h-4 w-4" />
                Book a Test Drive
              </Link>

              <div className="mt-auto">
                {user ? (
                  <div className="rounded-xl border border-ash/60 bg-white/[0.02] p-4">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-gold to-[#8a6c12] text-[12px] font-bold text-void">
                        {initials(user.name)}
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-white">
                          {user.name}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-gold/80">
                          {user.role}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={ROLE_HOME[user.role]}
                      className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-gold/35 bg-gold/10 py-2.5 text-[12px] font-semibold text-champagne"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      Go to dashboard
                    </Link>

                    <form onSubmit={handleLogout}>
                      <button
                        type="submit"
                        className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-[12px] font-semibold text-rose-300 transition-colors hover:bg-rose-500/10"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Sign out
                      </button>
                    </form>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="flex items-center justify-center gap-2 rounded-lg border border-gold/35 bg-gold/10 py-3 text-[12.5px] font-semibold text-champagne"
                  >
                    <UserIcon className="h-3.5 w-3.5" />
                    Sign in / Register
                  </Link>
                )}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function MenuLink({
  href,
  icon,
  label,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] text-white/80 transition-colors hover:bg-white/5 hover:text-gold"
    >
      {icon}
      {label}
    </Link>
  );
}
