"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Globe,
  Layers,
  Map as MapIcon,
  Moon,
  Mountain,
  Satellite,
  Sun,
  Trees,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { MapBaseStyleId } from "@/features/map/api/map.types";

type MapStyleDockProps = {
  baseStyle: MapBaseStyleId;
  onBaseStyleChange: (style: MapBaseStyleId) => void;
};

/** Order: avalkeshavarz-4 cores first, then extras. */
const STYLES: Array<{
  id: MapBaseStyleId;
  label: string;
  icon: typeof MapIcon;
}> = [
  { id: "default", label: "پیش‌فرض", icon: MapIcon },
  { id: "satellite", label: "ماهواره‌ای", icon: Satellite },
  { id: "standard", label: "استاندارد", icon: MapIcon },
  { id: "openstreet", label: "OpenStreetMap", icon: Globe },
  { id: "light", label: "روشن", icon: Sun },
  { id: "dark", label: "شب", icon: Moon },
  { id: "terrain", label: "پستی‌بلندی", icon: Mountain },
  { id: "outdoors", label: "طبیعت", icon: Trees },
];

export const MapStyleDock = ({ baseStyle, onBaseStyleChange }: MapStyleDockProps) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (rootRef.current && target && !rootRef.current.contains(target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [open]);

  const active = STYLES.find((style) => style.id === baseStyle) ?? STYLES[2];
  const ActiveIcon = active.icon;

  return (
    <div ref={rootRef} className="relative">
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="absolute right-0 top-[calc(100%+0.55rem)] w-52 overflow-hidden rounded-2xl border border-white/15 bg-black/75 p-1.5 shadow-2xl backdrop-blur-2xl"
          >
            {STYLES.map((style) => {
              const Icon = style.icon;
              const isActive = baseStyle === style.id;

              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => {
                    onBaseStyleChange(style.id);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-white/80 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="flex-1 text-right">{style.label}</span>
                  {isActive ? <Check className="size-4 shrink-0" /> : null}
                </button>
              );
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "inline-flex size-11 items-center justify-center rounded-2xl border shadow-xl backdrop-blur-2xl transition",
          open
            ? "border-primary/50 bg-primary text-primary-foreground"
            : "border-white/15 bg-black/45 text-white hover:bg-black/55",
        )}
        aria-label="انتخاب لایه نقشه"
        aria-expanded={open}
      >
        {open ? <Layers className="size-5" /> : <ActiveIcon className="size-5" />}
      </button>
    </div>
  );
};
