"use client";

import { useId } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  HARVEST_WINDOW_DAYS_MAX,
  HARVEST_WINDOW_DAYS_MIN,
  defaultHarvestWindowDays,
  harvestDurationFieldCopy,
  usesHarvestWindow,
} from "@/features/products/utils/product-listing-expiry";

type HarvestWindowDaysFieldProps = {
  status?: string | null;
  value: number | null | undefined;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  id?: string;
  error?: string;
};

export const HarvestWindowDaysField = ({
  status,
  value,
  onChange,
  disabled,
  id,
  error,
}: HarvestWindowDaysFieldProps) => {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  if (!usesHarvestWindow(status)) return null;

  const fallback = defaultHarvestWindowDays(status);
  const copy = harvestDurationFieldCopy(status);

  return (
    <div className="space-y-2">
      <Label htmlFor={fieldId}>{copy?.title ?? "مدت تقریبی برداشت (روز)"}</Label>
      <Input
        id={fieldId}
        type="number"
        inputMode="numeric"
        min={HARVEST_WINDOW_DAYS_MIN}
        max={HARVEST_WINDOW_DAYS_MAX}
        step={1}
        placeholder={fallback != null ? String(fallback) : undefined}
        disabled={disabled}
        value={value ?? ""}
        onChange={(event) => {
          const raw = event.target.value.trim();
          if (!raw) {
            onChange(null);
            return;
          }
          const next = Number(raw);
          onChange(Number.isFinite(next) ? Math.round(next) : null);
        }}
      />
      <p className="text-xs leading-relaxed text-muted-foreground">{copy?.hint}</p>
      {error ? <p className="text-sm font-medium text-destructive">{error}</p> : null}
    </div>
  );
};
