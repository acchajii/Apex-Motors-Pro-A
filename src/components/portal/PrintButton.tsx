"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label = "Print / Save PDF" }: { label?: string }) {
  return (
    <button
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-5 py-2.5 text-[12.5px] font-semibold text-champagne transition-colors hover:bg-gold hover:text-void"
    >
      <Printer className="h-4 w-4" />
      {label}
    </button>
  );
}
