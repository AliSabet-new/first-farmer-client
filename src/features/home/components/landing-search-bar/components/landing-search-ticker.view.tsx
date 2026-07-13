"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import type { LandingCountTickerItem } from "@/features/home/components/landing-search-bar/api/landing-counts.types";
import { cn } from "@/lib/utils";

const TICK_MS = 3200;

type LandingSearchTickerProps = {
  items: LandingCountTickerItem[];
  visible: boolean;
  compact?: boolean;
};

export const LandingSearchTicker = ({
  items,
  visible,
  compact = false,
}: LandingSearchTickerProps) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!visible || items.length <= 1) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % items.length);
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [items.length, visible]);

  useEffect(() => {
    if (index >= items.length) setIndex(0);
  }, [index, items.length]);

  if (!visible || items.length === 0) return null;

  const item = items[index] ?? items[0];

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-y-0 flex items-center overflow-hidden",
        compact ? "start-11 end-11" : "start-[3.25rem] end-12",
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={item.id}
          initial={{ y: "90%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-90%", opacity: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full items-baseline gap-1.5 truncate text-right"
          dir="rtl"
        >
          <span
            className={cn(
              "shrink-0 font-extrabold tracking-tight text-primary tabular-nums",
              compact ? "text-[12px]" : "text-[13px]",
            )}
          >
            {item.countLabel}
          </span>
          <span
            className={cn(
              "truncate text-muted-foreground",
              compact ? "text-[11px]" : "text-[12px]",
            )}
          >
            {item.suffix}
          </span>
        </motion.p>
      </AnimatePresence>
    </div>
  );
};
