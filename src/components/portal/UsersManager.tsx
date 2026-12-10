"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Loader2,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { createUser, deleteUser, updateUser } from "@/app/actions/portal";
import { StatusBadge } from "@/components/portal/ui";
import { cn, formatDate, initials } from "@/lib/utils";

export type ManagedUser = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "staff" | "customer";
  phone: string | null;
  city: string | null;
  country: string | null;
  isActive: boolean;
  createdAt: Date | string;
};

const ROLES = ["admin", "staff", "customer"] as const;

export function UsersManager({
  users,
  currentUserId,
}: {
  users: ManagedUser[];
  currentUserId: number;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ManagedUser | null>(null);
  const [deleting, setDeleting] = useState<ManagedUser | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return users.filter((u) => {
      if (filter !== "all" && u.role !== filter) return false;
      if (!term) return true;
      return `${u.name} ${u.email} ${u.city ?? ""}`.toLowerCase().includes(term);
    });
  }, [users, query, filter]);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {["all", ...ROLES].map((role) => (
            <button
              key={role}
              onClick={() => setFilter(role)}
              className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold capitalize transition-colors ${
                filter === role
                  ? "bg-gold text-void"
                  : "border border-ash/60 text-white/55 hover:border-gold/40 hover:text-gold"
              }`}
            >
              {role}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search users"
              className="w-full rounded-xl border border-ash/60 bg-void/60 py-2.5 pl-10 pr-3 text-[13px] text-white placeholder:text-white/30 focus:border-gold/50 focus:outline-none"
            />
          </div>
          <button
            onClick={() => setCreating(true)}
            className="btn-shine inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold via-champagne to-gold px-5 py-2.5 text-[12.5px] font-bold text-void"
          >
            <Plus className="h-4 w-4" />
            Add user
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] border-collapse text-left">
          <thead>
            <tr>
              {["User", "Role", "Contact", "Location", "Status", "Joined", ""].map(
                (heading) => (
                  <th
                    key={heading}
                    className="border-b border-ash/50 px-4 py-3 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white/40"
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {filtered.map((user) => (
              <tr key={user.id} className="transition-colors hover:bg-white/[0.02]">
                <td className="border-b border-ash/35 px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold to-[#8a6c12] text-[11px] font-bold text-void">
                      {initials(user.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-white">
                        {user.name}
                        {user.id === currentUserId && (
                          <span className="ml-2 rounded border border-gold/40 px-1.5 py-0.5 text-[9.5px] uppercase tracking-[0.12em] text-gold">
                            You
                          </span>
                        )}
                      </p>
                      <p className="truncate text-[11.5px] text-white/40">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5">
                  <RoleBadge role={user.role} />
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5 text-[12.5px] text-white/60">
                  {user.phone ?? "—"}
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5 text-[12.5px] text-white/60">
                  {[user.city, user.country].filter(Boolean).join(", ") || "—"}
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] ring-1",
                      user.isActive
                        ? "bg-emerald-500/12 text-emerald-300 ring-emerald-500/25"
                        : "bg-zinc-500/12 text-zinc-300 ring-zinc-500/25",
                    )}
                  >
                    {user.isActive ? "Active" : "Disabled"}
                  </span>
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5 text-[12px] whitespace-nowrap text-white/45">
                  {formatDate(user.createdAt)}
                </td>
                <td className="border-b border-ash/35 px-4 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setEditing(user)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-ash/60 px-2.5 py-1.5 text-[11.5px] font-semibold text-white/60 transition-colors hover:border-gold/50 hover:text-gold"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    {user.id !== currentUserId && (
                      <button
                        onClick={() => setDeleting(user)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-ash/60 px-2.5 py-1.5 text-[11.5px] font-semibold text-white/50 transition-colors hover:border-rose-400/50 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className="py-14 text-center text-[13px] text-white/40">
            No users match this view.
          </p>
        )}
      </div>

      <UserModal
        open={creating}
        onClose={() => setCreating(false)}
        action={createUser}
        user={null}
      />
      <UserModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        action={updateUser}
        user={editing}
      />

      <AnimatePresence>
        {deleting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeleting(null)}
            className="fixed inset-0 z-[70] grid place-items-center bg-void/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-ash/60 bg-carbon p-6"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-rose-400/30 bg-rose-400/10 text-rose-300">
                  <Trash2 className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    Remove this user?
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-white/50">
                    {deleting.name} ({deleting.email}) will lose access
                    immediately. Their order history is retained.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setDeleting(null)}
                  className="flex-1 rounded-xl border border-ash/60 py-2.5 text-[12.5px] font-semibold text-white/65 transition-colors hover:border-white/30"
                >
                  Keep account
                </button>
                <form action={deleteUser} className="flex-1">
                  <input type="hidden" name="id" value={deleting.id} />
                  <button
                    type="submit"
                    className="w-full rounded-xl border border-rose-400/40 bg-rose-400/10 py-2.5 text-[12.5px] font-semibold text-rose-200 transition-colors hover:bg-rose-400 hover:text-void"
                  >
                    Delete
                  </button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function RoleBadge({ role }: { role: string }) {
  const styles: Record<string, string> = {
    admin: "bg-gold/12 text-gold ring-gold/25",
    staff: "bg-sky-500/12 text-sky-300 ring-sky-500/25",
    customer: "bg-emerald-500/12 text-emerald-300 ring-emerald-500/25",
  };
  const icons: Record<string, React.ReactNode> = {
    admin: <ShieldCheck className="h-3 w-3" />,
    staff: <UserCog className="h-3 w-3" />,
    customer: <Users className="h-3 w-3" />,
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] ring-1",
        styles[role] ?? "bg-white/5 text-white/60 ring-white/10",
      )}
    >
      {icons[role]}
      {role}
    </span>
  );
}

function UserModal({
  open,
  onClose,
  action,
  user,
}: {
  open: boolean;
  onClose: () => void;
  action: (formData: FormData) => Promise<void>;
  user: ManagedUser | null;
}) {
  const [pending, setPending] = useState(false);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] grid place-items-start overflow-y-auto bg-void/85 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 26, scale: 0.97 }}
            onClick={(e) => e.stopPropagation()}
            className="my-8 w-full max-w-lg overflow-hidden rounded-3xl border border-ash/60 bg-carbon shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-ash/50 p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/[0.12] text-gold">
                  <UserCog className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {user ? "Edit user" : "Create user"}
                  </h3>
                  <p className="text-[12px] text-white/45">
                    {user
                      ? "Update account details, role or reset the password."
                      : "Issue credentials for a new staff member or client."}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-ash/60 text-white/60 transition-colors hover:border-rose-400/60 hover:text-rose-300"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              action={async (formData: FormData) => {
                setPending(true);
                await action(formData);
                setPending(false);
              }}
              className="space-y-4 p-6"
            >
              {user && <input type="hidden" name="id" value={user.id} />}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field name="name" label="Full name" defaultValue={user?.name} required />
                <Field
                  name="email"
                  label="Email"
                  type="email"
                  defaultValue={user?.email}
                  required
                />
                <Field
                  name="password"
                  label={user ? "New password (optional)" : "Password"}
                  type="password"
                  required={!user}
                  hint={user ? "Leave blank to keep the current password" : "Minimum 6 characters"}
                />
                <label className="block">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
                    Role
                  </span>
                  <select
                    name="role"
                    defaultValue={user?.role ?? "customer"}
                    className="mt-2 w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-2.5 text-[13px] text-white focus:border-gold/50 focus:outline-none"
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role} className="bg-carbon">
                        {role[0].toUpperCase() + role.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>
                <Field name="phone" label="Phone" defaultValue={user?.phone ?? ""} />
                <Field name="city" label="City" defaultValue={user?.city ?? ""} />
                <Field
                  name="country"
                  label="Country"
                  defaultValue={user?.country ?? ""}
                />
              </div>

              {user && (
                <label className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    name="isActive"
                    defaultChecked={user.isActive}
                    className="h-4 w-4 rounded border-ash/60 bg-void accent-[#c9a227]"
                  />
                  <span className="text-[13px] text-white/70">
                    Account is active and can sign in
                  </span>
                </label>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-ash/60 py-3 text-[12.5px] font-semibold text-white/65 transition-colors hover:border-white/30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="btn-shine flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold via-champagne to-gold py-3 text-[12.5px] font-bold text-void disabled:opacity-60"
                >
                  {pending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  {user ? "Save changes" : "Create user"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({
  name,
  label,
  defaultValue,
  type = "text",
  required,
  hint,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  type?: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/40">
        {label}
      </span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        required={required}
        className="mt-2 w-full rounded-xl border border-ash/60 bg-void/60 px-3.5 py-2.5 text-[13px] text-white focus:border-gold/50 focus:outline-none"
      />
      {hint && <span className="mt-1 block text-[10.5px] text-white/30">{hint}</span>}
    </label>
  );
}
