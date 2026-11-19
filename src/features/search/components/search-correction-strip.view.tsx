"use client";

import type { SearchCorrectionMeta } from "@/features/search/api/search-correction.types";

type SearchCorrectionStripProps = {
  correction?: SearchCorrectionMeta | null;
  onSearchSuggestion?: (term: string) => void;
  onSearchOriginal?: () => void;
};

/**
 * Unobtrusive correction feedback — does not rewrite the search input.
 */
export const SearchCorrectionStrip = ({
  correction,
  onSearchSuggestion,
  onSearchOriginal,
}: SearchCorrectionStripProps) => {
  if (!correction) return null;

  const suggestion =
    correction.suggestion?.trim() || correction.corrected?.trim() || "";

  if (correction.applied && suggestion) {
    return (
      <div
        className="rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-[12px] leading-5 text-emerald-950"
        role="status"
      >
        <p>
          نتایج برای «<span className="font-semibold">{suggestion}</span>»
          نمایش داده می‌شوند.
        </p>
        {onSearchOriginal ? (
          <button
            type="button"
            onClick={onSearchOriginal}
            className="mt-1 text-[11px] font-medium text-primary underline-offset-2 hover:underline"
          >
            جستجوی عبارت اصلی
          </button>
        ) : null}
      </div>
    );
  }

  if (
    !correction.applied &&
    suggestion &&
    (correction.confidence === "medium" ||
      correction.confidence === "high")
  ) {
    return (
      <div
        className="rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-[12px] leading-5 text-foreground/85"
        role="status"
      >
        <p>
          منظورتان «<span className="font-semibold">{suggestion}</span>» بود؟
        </p>
        {onSearchSuggestion ? (
          <button
            type="button"
            onClick={() => onSearchSuggestion(suggestion)}
            className="mt-1 text-[11px] font-medium text-primary underline-offset-2 hover:underline"
          >
            جستجوی این عبارت
          </button>
        ) : null}
      </div>
    );
  }

  return null;
};
