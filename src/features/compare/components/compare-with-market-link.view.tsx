"use client";

import { Scale } from "lucide-react";

import { Link } from "@/components/link";
import { cn } from "@/lib/utils";
import { trackCompareEvent } from "@/features/compare/compare.analytics";

type CompareWithMarketLinkProps = {
  query: string;
  className?: string;
};

/** Deep-link from product/ad detail into Market Pulse search. */
export const CompareWithMarketLink = ({ query, className }: CompareWithMarketLinkProps) => {
  const q = query.trim();
  if (!q) return null;

  return (
    <Link
      href={`/compare/search?q=${encodeURIComponent(q)}`}
      onClick={() => trackCompareEvent("commodity_search_submitted")}
      className={cn(
        "mx-3 mt-3 flex items-center justify-between gap-2 rounded-2xl bg-gradient-to-l from-[#e7f4ec] to-[#f4faf6] px-3.5 py-3 text-sm font-semibold text-[#0f5c32] shadow-sm ring-1 ring-[#146b3a]/15 transition active:scale-[0.99]",
        className,
      )}
    >
      <span className="inline-flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-xl bg-[#146b3a] text-white">
          <Scale className="size-3.5" />
        </span>
        مقایسه با میدان
      </span>
      <span className="text-[11px] font-medium text-[#146b3a]/80">نبض بازار</span>
    </Link>
  );
};
