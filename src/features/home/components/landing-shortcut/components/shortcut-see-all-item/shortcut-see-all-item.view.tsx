"use client";

import { ChevronLeft } from "lucide-react";

import { Link } from "@/components/link";

export const ShortcutSeeAllItem = () => {
  return (
    <Link
      href="/services"
      className="group mx-auto flex w-full max-w-16 flex-col items-center gap-1.5 transition-transform duration-200 active:scale-[0.97]"
    >
      <div className="relative flex size-[3.35rem] items-center justify-center rounded-full bg-muted/50 ring-1 ring-border/50 transition duration-200 group-hover:ring-primary/25">
        <ChevronLeft
          size={18}
          strokeWidth={2}
          className="text-muted-foreground transition-colors group-hover:text-primary"
        />
      </div>
      <span className="text-center text-[11px] font-medium leading-snug text-foreground/85 transition-colors group-hover:text-primary">
        همه
      </span>
    </Link>
  );
};
