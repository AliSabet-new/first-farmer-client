"use client";

import { Link } from "@/components/link";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";

import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";

type StoryItemProps = {
  item: LandingShortcutItem;
  showCount?: boolean;
  isLoadingCount?: boolean;
};

export const StoryItem = ({ item }: StoryItemProps) => {
  return (
    <Link
      href={item.href}
      className="group flex w-[4.75rem] shrink-0 flex-col items-center gap-1.5 transition-transform duration-200 active:scale-[0.97]"
    >
      <span className="rounded-full bg-linear-to-tr from-primary via-emerald-400 to-lime-300 p-[2px] shadow-[0_6px_14px_-10px_rgba(0,140,69,0.7)] transition duration-300 group-hover:scale-[1.04]">
        <span className="block rounded-full bg-background p-[2px]">
          <span className="relative block size-[3.55rem] overflow-hidden rounded-full bg-muted">
            <ShortcutIcon iconKey={item.iconKey} alt={item.title} />
          </span>
        </span>
      </span>

      <span className="line-clamp-1 w-full text-center text-[11px] font-semibold leading-tight text-foreground/90 transition-colors group-hover:text-primary">
        {item.title}
      </span>
    </Link>
  );
};
