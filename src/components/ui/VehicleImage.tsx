"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function VehicleImage({
  src,
  alt,
  className,
  imgClassName,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-[radial-gradient(120%_120%_at_20%_0%,#1b202b_0%,#0c0e13_55%,#07080b_100%)]",
        className,
      )}
    >
      {!failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      ) : (
        <div className="grid h-full w-full place-items-center">
          <span className="font-display text-2xl tracking-[0.35em] text-gold/45">
            APEX
          </span>
        </div>
      )}
    </div>
  );
}
