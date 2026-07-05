"use client";

import { useMemo } from "react";

import { cn } from "@/lib/utils";

export type WeightUnit = "kg" | "ton" | "gram" | "pack" | "count";

const WEIGHT_UNITS: Array<{ id: WeightUnit; label: string }> = [
  { id: "kg", label: "کیلوگرم" },
  { id: "ton", label: "تن" },
  { id: "gram", label: "گرم" },
  { id: "pack", label: "بسته" },
  { id: "count", label: "عدد" },
];

/** API stores weight in kilograms */
export const weightToKilograms = (amount: number, unit: WeightUnit) => {
  if (!amount || amount <= 0) return undefined;
  switch (unit) {
    case "ton":
      return amount * 1000;
    case "gram":
      return amount / 1000;
    default:
      return amount;
  }
};

export const kilogramsToDisplay = (kg?: number, unit: WeightUnit = "kg") => {
  if (kg == null || kg <= 0) return "";
  switch (unit) {
    case "ton":
      return String(kg / 1000);
    case "gram":
      return String(kg * 1000);
    default:
      return String(kg);
  }
};

type ProductWeightInputProps = {
  value?: number;
  unit: WeightUnit;
  onValueChange: (kg: number | undefined) => void;
  onUnitChange: (unit: WeightUnit) => void;
  disabled?: boolean;
  className?: string;
  hint?: string;
};

export const ProductWeightInput = ({
  value,
  unit,
  onValueChange,
  onUnitChange,
  disabled = false,
  className,
  hint = "مقدار قابل عرضه محصول (اختیاری)",
}: ProductWeightInputProps) => {
  const displayValue = useMemo(() => kilogramsToDisplay(value, unit), [value, unit]);
  const unitMeta = WEIGHT_UNITS.find((item) => item.id === unit) ?? WEIGHT_UNITS[0];

  const preview = useMemo(() => {
    if (!value || value <= 0) return null;

    const kgLabel = `${value.toLocaleString("fa-IR")} کیلوگرم`;
    if (unit === "kg") return kgLabel;
    if (unit === "ton") return `${(value / 1000).toLocaleString("fa-IR")} تن (${kgLabel})`;
    if (unit === "gram") return `${(value * 1000).toLocaleString("fa-IR")} گرم (${kgLabel})`;
    if (unit === "pack") return `${displayValue} بسته`;
    return `${displayValue} عدد`;
  }, [value, unit, displayValue]);

  return (
    <div className={cn("space-y-2", className)}>
      <div
        className={cn(
          "flex overflow-hidden rounded-xl border border-input bg-background shadow-sm transition",
          "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15",
          disabled && "opacity-60",
        )}
        dir="ltr"
      >
        <input
          type="text"
          inputMode="decimal"
          disabled={disabled}
          placeholder="0"
          value={displayValue}
          className="min-w-0 flex-1 border-0 bg-transparent px-4 py-3 text-left text-base font-semibold outline-none placeholder:font-normal placeholder:text-muted-foreground"
          onChange={(event) => {
            const raw = event.target.value.replace(/[^\d.]/g, "");
            if (!raw) {
              onValueChange(undefined);
              return;
            }

            const amount = Number(raw);
            if (!Number.isFinite(amount) || amount <= 0) {
              onValueChange(undefined);
              return;
            }

            onValueChange(weightToKilograms(amount, unit));
          }}
        />

        <div className="w-px shrink-0 self-stretch bg-border" />

        <select
          disabled={disabled}
          value={unit}
          onChange={(event) => onUnitChange(event.target.value as WeightUnit)}
          className="w-[30%] min-w-[5.5rem] max-w-[7.5rem] shrink-0 cursor-pointer border-0 bg-muted/40 px-2 py-3 text-center text-xs font-bold text-foreground outline-none"
          aria-label="واحد اندازه‌گیری"
        >
          {WEIGHT_UNITS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {preview ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-800">
          مقدار: {preview}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          {hint}
          <span className="mx-1 text-muted-foreground/70">·</span>
          واحد: {unitMeta.label}
        </p>
      )}
    </div>
  );
};
