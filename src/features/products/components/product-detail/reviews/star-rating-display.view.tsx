"use client";

import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

type StarRatingDisplayProps = {
  value: number;
  size?: "sm" | "md";
  showValue?: boolean;
  className?: string;
};

export const StarRatingDisplay = ({
  value,
  size = "sm",
  showValue = false,
  className,
}: StarRatingDisplayProps) => {
  const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            iconSize,
            star <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-gray-200",
          )}
        />
      ))}
      {showValue && value > 0 ? (
        <span className="mr-1 text-xs font-medium text-gray-500">({value.toFixed(1)})</span>
      ) : null}
    </div>
  );
};
