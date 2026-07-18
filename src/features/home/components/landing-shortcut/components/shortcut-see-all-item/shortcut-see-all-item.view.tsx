"use client";

import { ChevronLeft } from "lucide-react";

import { Link } from "@/components/link";

export const ShortcutSeeAllItem = () => {
  return (
    <Link
      href="/services"
      className="group flex w-full flex-col items-center justify-center gap-1 rounded-xl bg-card px-1.5 py-2.5 shadow-[0_3px_10px_-6px_rgba(15,23,42,0.18)] ring-1 ring-border/60 transition duration-200 hover:ring-primary/25 active:scale-[0.97]"
    >
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/60">
        <ChevronLeft
          size={16}
          strokeWidth={2}
          className="text-muted-foreground transition-colors group-hover:text-primary"
        />
      </div>
      <span className="text-center text-[10px] font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
        همه
      </span>
    </Link>
  );
};
