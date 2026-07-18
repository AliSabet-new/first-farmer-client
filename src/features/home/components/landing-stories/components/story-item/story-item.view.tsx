"use client";

import { Link } from "@/components/link";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";

import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";

type StoryItemProps = {
  item: LandingShortcutItem;
};

export const StoryItem = ({ item }: StoryItemProps) => {
  return (
    <Link
      href={item.href}
      className="group flex w-17 shrink-0 flex-col items-center gap-1 transition-transform duration-200 active:scale-[0.97]"
    >
      {/* Solid yellow ring + white inset — Basalam-style story circle */}
      <span className="rounded-full border-[2.5px] border-amber-400 bg-background p-[3px] transition duration-200 group-hover:scale-[1.03]">
        <span className="relative block size-[3.35rem] overflow-hidden rounded-full bg-muted">
          <ShortcutIcon iconKey={item.iconKey} alt={item.title} priority />
        </span>
      </span>

      <span className="line-clamp-1 w-full text-center text-[11px] font-medium leading-tight text-foreground/85 transition-colors group-hover:text-primary">
        {item.title}
      </span>
    </Link>
  );
};
