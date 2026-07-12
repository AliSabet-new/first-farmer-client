"use client";

import { Link } from "@/components/link";
import { formatCountLabel } from "@/features/home/components/landing-shortcut/utils/format-count-label";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";

import type { ShortcutItemProps } from "@/features/home/components/landing-shortcut/components/shortcut-item/types";

const formatCompactCount = (n: number) => {
  const full = formatCountLabel(n);
  return full.replace(/\s*مورد$/, "").trim();
};

export const ShortcutItem = ({
  item,
  showCount = false,
  isLoadingCount = false,
}: ShortcutItemProps) => {
  const badge = item.description?.trim();
  const shouldShowCount = showCount && item.count != null;

  return (
    <Link
      href={item.href}
      className="group mx-auto flex w-full max-w-17 flex-col items-center transition-transform duration-200 active:scale-[0.96]"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-full shadow-[0_6px_14px_-8px_rgba(15,23,42,0.5)] ring-2 ring-background transition duration-200 group-hover:ring-primary/25">
        <ShortcutIcon iconKey={item.iconKey} alt={item.title} />

        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/55 to-transparent px-1 pb-1.5 pt-6">
          <span className="line-clamp-2 text-center text-[9px] font-semibold leading-3 text-white">
            {item.title}
          </span>

          {shouldShowCount ? (
            isLoadingCount ? (
              <span className="mx-auto mt-0.5 block h-2 w-8 animate-pulse rounded-full bg-white/30" aria-hidden />
            ) : (
              <span className="mt-0.5 block text-center text-[8px] font-medium text-white/80" dir="rtl">
                {formatCompactCount(item.count ?? 0)}
              </span>
            )
          ) : null}
        </div>

        {badge ? (
          <span className="absolute inset-s-1 top-1 z-10 max-w-13 truncate rounded-full bg-primary px-1.5 py-0.5 text-[7px] font-bold leading-none text-primary-foreground shadow-sm">
            {badge}
          </span>
        ) : null}
      </div>
    </Link>
  );
};
