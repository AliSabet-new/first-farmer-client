"use client";

import { ChevronLeft } from "lucide-react";

import { Link } from "@/components/link";

export const StorySpecialsLink = () => {
  return (
    <Link
      href="/special-sales"
      className="group flex max-w-34 shrink-0 flex-col items-start gap-0.5 text-right transition-opacity active:opacity-80"
    >
      <span className="text-[12px] font-medium leading-snug text-foreground">
        بهترین‌های بازار رو ببین
      </span>
      <span className="inline-flex items-center gap-0.5 text-[14px] font-bold leading-snug text-primary">
        برو به ویژه‌ها
        <ChevronLeft
          size={15}
          strokeWidth={2.5}
          className="shrink-0 transition-transform group-hover:-translate-x-0.5"
          aria-hidden
        />
      </span>
    </Link>
  );
};
