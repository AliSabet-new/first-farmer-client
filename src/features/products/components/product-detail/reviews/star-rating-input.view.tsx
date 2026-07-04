"use client";

import { Star } from "lucide-react";

import { RATING_LABELS } from "@/features/products/api/product-reviews.utils";
import { cn } from "@/lib/utils";

type StarRatingInputProps = {
  value: number;
  onChange: (value: number) => void;
  layout?: "stacked" | "inline";
  className?: string;
};

export const StarRatingInput = ({
  value,
  onChange,
  layout = "inline",
  className,
}: StarRatingInputProps) => {
  const stars = (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="rounded p-0.5 transition-transform active:scale-90"
          aria-label={`امتیاز ${star}`}
        >
          <Star
            className={cn(
              layout === "inline" ? "h-6 w-6" : "h-8 w-8",
              star <= value ? "fill-amber-400 text-amber-400" : "text-gray-300",
            )}
          />
        </button>
      ))}
    </div>
  );

  if (layout === "stacked") {
    return (
      <div className={cn("flex flex-col items-center gap-2", className)}>
        {stars}
        <span className="min-h-5 text-xs font-medium text-emerald-700">
          {value > 0 ? RATING_LABELS[value - 1] : "امتیاز خود را انتخاب کنید"}
        </span>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <span className="text-sm font-bold text-neutral-700">امتیاز شما:</span>
      {stars}
      {value > 0 ? (
        <span className="text-xs font-medium text-emerald-700">{RATING_LABELS[value - 1]}</span>
      ) : null}
    </div>
  );
};
