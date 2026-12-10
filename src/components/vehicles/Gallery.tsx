"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";

export function Gallery({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const list = images.length ? images : ["/images/showroom-interior.jpg"];
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [lightbox, setLightbox] = useState(false);

  const go = useCallback(
    (next: number) => {
      setDirection(next > index ? 1 : -1);
      setIndex((next + list.length) % list.length);
    },
    [index, list.length],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(index + 1);
      if (event.key === "ArrowLeft") go(index - 1);
      if (event.key === "Escape") setLightbox(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index]);

  return (
    <>
      <div className="relative overflow-hidden rounded-3xl border border-ash/55 bg-graphite">
        <div className="relative aspect-[16/10] w-full sm:aspect-[16/9]">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={index}
              custom={direction}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={list[index]}
                alt={`${alt} — view ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </motion.div>
          </AnimatePresence>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/70 via-transparent to-void/30" />

          {list.length > 1 && (
            <>
              <button
                onClick={() => go(index - 1)}
                className="absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-void/60 text-white/80 backdrop-blur transition-all hover:border-gold hover:bg-gold hover:text-void"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => go(index + 1)}
                className="absolute right-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-void/60 text-white/80 backdrop-blur transition-all hover:border-gold hover:bg-gold hover:text-void"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <button
            onClick={() => setLightbox(true)}
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-void/60 text-white/80 backdrop-blur transition-colors hover:border-gold hover:text-gold"
            aria-label="Expand gallery"
          >
            <Expand className="h-4 w-4" />
          </button>

          <div className="absolute bottom-4 right-5 rounded-full border border-white/12 bg-void/60 px-3 py-1 text-[11px] font-medium text-white/70 backdrop-blur">
            {index + 1} / {list.length}
          </div>
        </div>

        {list.length > 1 && (
          <div className="no-scrollbar flex gap-3 overflow-x-auto p-4">
            {list.map((image, i) => (
              <button
                key={`${image}-${i}`}
                onClick={() => go(i)}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border transition-all duration-300 ${
                  i === index
                    ? "border-gold opacity-100"
                    : "border-ash/60 opacity-55 hover:opacity-90"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(false)}
            className="fixed inset-0 z-[60] grid place-items-center bg-void/95 p-4 backdrop-blur-md"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={list[index]}
              alt={`${alt} enlarged`}
              className="max-h-[86vh] max-w-full rounded-2xl object-contain"
            />
            <button
              onClick={() => setLightbox(false)}
              className="absolute right-6 top-6 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-void/70 text-white"
              aria-label="Close"
            >
              <ChevronRight className="h-5 w-5 rotate-90" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
