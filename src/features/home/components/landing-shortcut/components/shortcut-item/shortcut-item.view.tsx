"use client";

import { Link } from "@/components/link";
import { formatCountLabel } from "@/features/home/components/landing-shortcut/utils/format-count-label";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";

import type { ShortcutItemProps } from "@/features/home/components/landing-shortcut/components/shortcut-item/types";

export const ShortcutItem = ({
  item,
  showCount = false,
  isLoadingCount = false,
}: ShortcutItemProps) => {
  const shouldShowCount = showCount && item.count != null;

  return (
    <Link
      href={item.href}
      className="flex flex-shrink-0 flex-col items-center gap-0"
    >
      <div className="relative flex h-[78px] w-[78px] items-center justify-center rounded-full shadow-sm ring-2 ring-yellow-300">
        <ShortcutIcon iconKey={item.iconKey} alt={item.title} />
      </div>

      <div className="mt-1 flex w-[90px] min-w-[90px] flex-col items-center gap-0 px-0.5 text-center leading-none">
        <span className="line-clamp-2 w-full text-[11px] font-semibold leading-tight text-gray-800">
          {item.title}
        </span>

        {item.description ? (
          <span className="mt-0.5 line-clamp-1 w-full rounded-full px-1.5 py-px text-[10px] font-semibold leading-tight text-gray-500 opacity-90">
            {item.description}
          </span>
        ) : null}
      </div>

      {shouldShowCount && (
        <div className="mt-0.5 flex w-[90px] min-w-[90px] items-center justify-center px-0.5">
          {isLoadingCount ? (
            <span
              className="inline-block h-[18px] w-[76px] max-w-full animate-pulse rounded-full bg-gray-200"
              aria-hidden
            />
          ) : (
            <span
              className="inline-flex max-w-full items-center justify-center rounded-full px-1.5 py-px text-center text-[10px] font-semibold leading-none text-gray-500"
              dir="rtl"
            >
              <span className="truncate py-0.5">
                {formatCountLabel(item.count ?? 0)}
              </span>
            </span>
          )}
        </div>
      )}
    </Link>
  );
};
