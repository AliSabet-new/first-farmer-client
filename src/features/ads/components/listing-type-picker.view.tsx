"use client";

import { Label } from "@/components/ui/label";
import type { ListingType } from "@/features/ads/api/ad-detail.types";
import { LISTING_TYPE_FORM_OPTIONS } from "@/features/ads/listing-type.constants";
import { cn } from "@/lib/utils";

type ListingTypePickerProps = {
  value: ListingType;
  onChange: (value: ListingType) => void;
  disabled?: boolean;
  label?: string;
};

export const ListingTypePicker = ({
  value,
  onChange,
  disabled = false,
  label = "نوع آگهی",
}: ListingTypePickerProps) => (
  <div className="space-y-2">
    <Label>{label}</Label>
    <div className="grid grid-cols-2 gap-2">
      {LISTING_TYPE_FORM_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          disabled={disabled}
          onClick={() => onChange(option.value)}
          className={cn(
            "rounded-xl border px-3 py-2.5 text-sm font-medium transition",
            value === option.value
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-background text-foreground hover:bg-muted/40",
            disabled && "cursor-not-allowed opacity-60",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  </div>
);
