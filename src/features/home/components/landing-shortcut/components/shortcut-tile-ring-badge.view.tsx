"use client";

import { cn } from "@/lib/utils";

const CSS_COLOR = /^(#|rgb|hsl|hwb|lab|lch|oklab|oklch|color\()/i;

/** `bg-sky-500` stays a class. `#0ea5e9` stays a CSS color. */
const resolveBadgePaint = (color?: string | null) => {
  const value = color?.trim();
  if (!value) return {};
  if (CSS_COLOR.test(value)) return { css: value };
  if (value.startsWith("bg-")) return { className: value };
  if (/^(border|text|ring|fill|stroke)-/.test(value)) {
    return { className: `bg-${value.slice(value.indexOf("-") + 1)}` };
  }
  return { className: `bg-${value}` };
};

type ShortcutTileRingBadgeProps = {
  /** Omit or leave blank to show the ring with no pill. */
  label?: string | null;
  /** Tailwind class (`bg-sky-500`) or CSS color (`#0ea5e9`). Empty keeps orange. */
  color?: string | null;
  children: React.ReactNode;
  className?: string;
};

/** Colored ring around a tile icon, with an optional pill on the bottom. */
export const ShortcutTileRingBadge = ({
  label,
  color,
  children,
  className,
}: ShortcutTileRingBadgeProps) => {
  const text = label?.trim();
  const paint = resolveBadgePaint(color);

  return (
    <div className={cn("relative inline-flex", text && "pb-1", className)}>
      <span
        className={cn("rounded-full p-0.5", paint.className ?? "bg-[#ff8f6b]")}
        style={paint.css ? { backgroundColor: paint.css } : undefined}
      >
        <span className="block rounded-full bg-background p-[2.5px]">{children}</span>
      </span>

      {text ? (
        <span
          className={cn(
            "absolute bottom-0 left-1/2 z-10 -translate-x-1/2 translate-y-[35%] whitespace-nowrap rounded-[5px] px-[7px] py-[3px] text-[9px] font-bold leading-none text-white shadow-[0_1px_3px_rgba(0,0,0,0.12)] ring-[2.5px] ring-card",
            paint.className ?? "bg-[#ff5722]",
          )}
          style={paint.css ? { backgroundColor: paint.css } : undefined}
          aria-hidden
        >
          {text}
        </span>
      ) : null}
    </div>
  );
};
