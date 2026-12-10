import { Check, Mail, MailOpen, Phone } from "lucide-react";
import { guard } from "@/lib/guards";
import { ensureSeeded } from "@/lib/seed";
import { getMessages } from "@/lib/portal-data";
import { toggleMessageHandled } from "@/app/actions/portal";
import {
  EmptyState,
  Panel,
  PortalPageHeader,
  StatCard,
} from "@/components/portal/ui";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Enquiries" };

export default async function AdminMessages() {
  await guard(["admin", "staff"], "/admin/messages");
  await ensureSeeded();

  const messages = await getMessages();
  const open = messages.filter((m) => !m.handled).length;

  return (
    <>
      <PortalPageHeader
        eyebrow="Administration"
        title="Enquiries & messages"
        description="Every enquiry submitted through the public contact form, ready for your concierge team to action."
      />

      <div className="mb-6 grid gap-5 sm:grid-cols-3">
        <StatCard label="Total enquiries" value={messages.length} icon={<Mail className="h-4 w-4" />} />
        <StatCard label="Awaiting reply" value={open} tone="rose" icon={<MailOpen className="h-4 w-4" />} />
        <StatCard
          label="Handled"
          value={messages.length - open}
          tone="emerald"
          icon={<Check className="h-4 w-4" />}
        />
      </div>

      {messages.length === 0 ? (
        <Panel>
          <EmptyState
            title="No enquiries yet"
            description="Messages from the public contact form will land here."
          />
        </Panel>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {messages.map((message) => (
            <Panel
              key={message.id}
              className={message.handled ? "opacity-70" : ""}
              bodyClassName="p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-[15px] font-semibold text-white">
                    {message.subject}
                  </p>
                  <p className="mt-1 text-[12px] text-white/40">
                    {message.name} · {message.email}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] ring-1 ${
                    message.handled
                      ? "bg-emerald-500/12 text-emerald-300 ring-emerald-500/25"
                      : "bg-amber-500/12 text-amber-300 ring-amber-500/25"
                  }`}
                >
                  {message.handled ? "Handled" : "Open"}
                </span>
              </div>

              <p className="mt-4 whitespace-pre-line text-[13px] leading-relaxed text-white/60">
                {message.message}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ash/45 pt-4">
                <div className="flex items-center gap-4 text-[11.5px] text-white/35">
                  <span>{formatDateTime(message.createdAt)}</span>
                  {message.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone className="h-3 w-3" />
                      {message.phone}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject)}`}
                    className="rounded-lg border border-ash/60 px-3 py-1.5 text-[11.5px] font-semibold text-white/60 transition-colors hover:border-gold/50 hover:text-gold"
                  >
                    Reply
                  </a>
                  <form action={toggleMessageHandled}>
                    <input type="hidden" name="id" value={message.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/10 px-3 py-1.5 text-[11.5px] font-semibold text-champagne transition-colors hover:bg-gold hover:text-void"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {message.handled ? "Reopen" : "Mark handled"}
                    </button>
                  </form>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </>
  );
}
