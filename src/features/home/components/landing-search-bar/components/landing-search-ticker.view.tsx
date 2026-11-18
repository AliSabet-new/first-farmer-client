"use client";

import { useEffect, useState } from "react";
import { Image } from "@/components/app-image";
import { AnimatePresence, motion } from "framer-motion";

import { AppLogoWordmark } from "@/components/icons/app-logo-wordmark";
import type { LandingCountTickerItem } from "@/features/home/components/landing-search-bar/api/landing-counts.types";
import {
  isConstrainedConnection,
  prefersReducedMotion,
} from "@/lib/network-connection";
import { cn } from "@/lib/utils";

/** مکث بین هر خط */
const TICK_MS = 4200;

type LandingSearchTickerProps = {
  items: LandingCountTickerItem[];
  visible: boolean;
  compact?: boolean;
};

const TickerLine = ({
  item,
  compact,
}: {
  item: LandingCountTickerItem;
  compact: boolean;
}) => (
  <div className="flex w-full items-center gap-1.5 overflow-hidden" dir="rtl">
    {item.showLogo ? (
      <span
        className={cn(
          "inline-flex min-w-0 items-center gap-1 font-medium text-foreground/85 text-xs",
        )}
      >
        {item.prefix ? <span className="shrink-0">{item.prefix}</span> : null}
        <AppLogoWordmark className={cn("w-auto shrink-0 h-5")} />
        {item.suffix ? (
          <span className="min-w-0 truncate">{item.suffix}</span>
        ) : null}
      </span>
    ) : (
      <span
        className={cn(
          "inline-flex min-w-0 items-center gap-1.5 font-medium text-foreground/85",
          compact ? "text-[11px]" : "text-[12px]",
        )}
      >
        {item.iconSrc ? (
          <Image
            src={item.iconSrc}
            alt=""
            width={compact ? 16 : 18}
            height={compact ? 16 : 18}
            className={cn(
              "shrink-0 object-contain",
              compact ? "size-4" : "size-[18px]",
            )}
          />
        ) : null}
        <span className="min-w-0 truncate">{item.primary}</span>
      </span>
    )}

    {item.badge ? (
      <span
        className={cn(
          "inline-flex shrink-0 items-center rounded-md bg-muted px-1.5 py-0.5 font-medium text-muted-foreground",
          compact ? "text-[9px]" : "text-[10px]",
        )}
      >
        {item.badge}
      </span>
    ) : null}
  </div>
);

export const LandingSearchTicker = ({
  items,
  visible,
  compact = false,
}: LandingSearchTickerProps) => {
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    setAnimate(!(prefersReducedMotion() || isConstrainedConnection()));
  }, []);

  useEffect(() => {
    if (!visible || items.length <= 1 || !animate) return;
    if (items[0]?.showLogo) return;

    const timer = window.setInterval(() => {
      setIndex((current) => {
        const next = current + 1;
        if (next >= items.length || items[next]?.showLogo) {
          window.clearInterval(timer);
          return Math.min(next, items.length - 1);
        }
        return next;
      });
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [animate, items, visible]);

  if (!visible || items.length === 0) return null;

  const safeIndex = Math.min(index, items.length - 1);
  const item = items[safeIndex] ?? items[0];

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-y-0 start-0 flex items-center overflow-hidden",
        compact ? "ps-3.5 pe-11" : "ps-4 pe-12",
      )}
    >
      {animate ? (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={item.id}
            initial={{ y: "90%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-90%", opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="w-full"
          >
            <TickerLine item={item} compact={compact} />
          </motion.div>
        </AnimatePresence>
      ) : (
        <TickerLine item={item} compact={compact} />
      )}
    </div>
  );
};
