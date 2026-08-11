"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { formatDecimalAmount, parseDecimalNumber, sanitizeDecimalInput } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

export type WeightUnit = "kg" | "ton" | "gram" | "pack" | "count";

export const WEIGHT_UNITS: Array<{ id: WeightUnit; label: string; api: string }> = [
  { id: "kg", label: "کیلوگرم", api: "KG" },
  { id: "ton", label: "تن", api: "TON" },
  { id: "gram", label: "گرم", api: "GRAM" },
  { id: "pack", label: "بسته", api: "PACK" },
  { id: "count", label: "عدد", api: "COUNT" },
];

export const weightUnitToApi = (unit: WeightUnit): string =>
  WEIGHT_UNITS.find((item) => item.id === unit)?.api ?? "KG";

export const weightUnitFromApi = (unit?: string | null): WeightUnit => {
  const normalized = String(unit ?? "KG").trim().toUpperCase();
  const match = WEIGHT_UNITS.find((item) => item.api === normalized);
  return match?.id ?? "kg";
};

export const weightUnitLabel = (unit?: string | null): string => {
  const id = weightUnitFromApi(unit);
  return WEIGHT_UNITS.find((item) => item.id === id)?.label ?? "کیلوگرم";
};

type ProductWeightInputProps = {
  /** Display amount as entered by the user (not converted). */
  value?: number;
  unit: string;
  /** Override unit list (defaults to product weight units). */
  units?: Array<{ id: string; label: string }>;
  onValueChange: (amount: number | undefined) => void;
  onUnitChange: (unit: string) => void;
  disabled?: boolean;
  className?: string;
  hint?: string;
};

const MAX_FRACTION_DIGITS = 3;

const toDisplay = (value?: number) => {
  const numeric = parseDecimalNumber(value);
  return Number.isFinite(numeric) && numeric > 0
    ? formatDecimalAmount(numeric, MAX_FRACTION_DIGITS)
    : "";
};

export const ProductWeightInput = ({
  value,
  unit,
  units,
  onValueChange,
  onUnitChange,
  disabled = false,
  className,
  hint = "مقدار قابل عرضه محصول",
}: ProductWeightInputProps) => {
  const focusedRef = useRef(false);
  const [display, setDisplay] = useState(() => toDisplay(value));
  const unitOptions = units?.length ? units : WEIGHT_UNITS;
  const unitMeta = useMemo(
    () => unitOptions.find((item) => item.id === unit) ?? unitOptions[0]!,
    [unit, unitOptions],
  );

  useEffect(() => {
    if (focusedRef.current) return;
    setDisplay(toDisplay(value));
  }, [value]);

  const preview = useMemo(() => {
    if (!value || value <= 0) return null;
    return `${formatDecimalAmount(value, MAX_FRACTION_DIGITS)} ${unitMeta.label}`;
  }, [value, unitMeta.label]);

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
        {/* Unit on the left (LTR): select first */}
        <select
          disabled={disabled}
          value={unit}
          onChange={(event) => onUnitChange(event.target.value)}
          className="w-[30%] min-w-[5.5rem] max-w-[7.5rem] shrink-0 cursor-pointer border-0 bg-muted/40 px-2 py-3 text-center text-xs font-bold text-foreground outline-none"
          aria-label="واحد اندازه‌گیری"
        >
          {unitOptions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>

        <div className="w-px shrink-0 self-stretch bg-border" />

        <input
          type="text"
          inputMode="decimal"
          disabled={disabled}
          placeholder="0"
          value={display}
          autoComplete="off"
          className="min-w-0 flex-1 border-0 bg-transparent px-4 py-3 text-left text-base font-semibold outline-none placeholder:text-[0.9em] placeholder:font-normal placeholder:text-muted-foreground"
          onFocus={() => {
            focusedRef.current = true;
          }}
          onBlur={() => {
            focusedRef.current = false;
            const numeric = parseDecimalNumber(display);
            onValueChange(Number.isFinite(numeric) && numeric > 0 ? numeric : undefined);
            setDisplay(toDisplay(Number.isFinite(numeric) && numeric > 0 ? numeric : undefined));
          }}
          onChange={(event) => {
            const sanitized = sanitizeDecimalInput(event.target.value, MAX_FRACTION_DIGITS);
            setDisplay(sanitized);
            const numeric = parseDecimalNumber(sanitized);
            onValueChange(Number.isFinite(numeric) && numeric > 0 ? numeric : undefined);
          }}
        />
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
