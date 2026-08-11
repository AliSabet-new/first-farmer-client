"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { digitsOnly, formatCurrency, formatGroupedDigits } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

type ProductPriceUnitInputProps = {
  value?: number;
  unit: string;
  units: Array<{ id: string; label: string }>;
  onValueChange: (amount: number | undefined) => void;
  onUnitChange: (unit: string) => void;
  disabled?: boolean;
  className?: string;
  hint?: string;
};

const toDisplay = (value?: number) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0
    ? formatGroupedDigits(String(Math.round(numeric)))
    : "";
};

const toAmount = (raw: string) => {
  const digits = digitsOnly(raw);
  return digits ? Number(digits) : 0;
};

export const ProductPriceUnitInput = ({
  value,
  unit,
  units,
  onValueChange,
  onUnitChange,
  disabled = false,
  className,
  hint = "قیمت به تومان برای هر واحد انتخاب‌شده",
}: ProductPriceUnitInputProps) => {
  const focusedRef = useRef(false);
  const [display, setDisplay] = useState(() => toDisplay(value));
  const unitMeta = useMemo(
    () => units.find((item) => item.id === unit) ?? units[0]!,
    [unit, units],
  );

  useEffect(() => {
    if (focusedRef.current) return;
    setDisplay(toDisplay(value));
  }, [value]);

  const preview = useMemo(() => {
    if (!value || value <= 0) return null;
    return `${formatCurrency(value)} تومان / ${unitMeta.label}`;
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
        <select
          disabled={disabled}
          value={unit}
          onChange={(event) => onUnitChange(event.target.value)}
          className="w-[30%] min-w-[5.5rem] max-w-[7.5rem] shrink-0 cursor-pointer border-0 bg-muted/40 px-2 py-3 text-center text-xs font-bold text-foreground outline-none"
          aria-label="واحد قیمت"
        >
          {units.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>

        <div className="w-px shrink-0 self-stretch bg-border" />

        <div className="relative min-w-0 flex-1">
          <input
            type="text"
            inputMode="numeric"
            disabled={disabled}
            placeholder="0"
            value={display}
            autoComplete="off"
            className="w-full border-0 bg-transparent px-4 py-3 pr-14 text-left text-base font-semibold outline-none placeholder:text-[0.9em] placeholder:font-normal placeholder:text-muted-foreground"
            onFocus={() => {
              focusedRef.current = true;
            }}
            onBlur={() => {
              focusedRef.current = false;
              const numeric = toAmount(display);
              onValueChange(numeric > 0 ? numeric : undefined);
              setDisplay(toDisplay(numeric > 0 ? numeric : undefined));
            }}
            onChange={(event) => {
              const digits = digitsOnly(event.target.value);
              setDisplay(formatGroupedDigits(digits));
              const numeric = digits ? Number(digits) : 0;
              onValueChange(numeric > 0 ? numeric : undefined);
            }}
            onPaste={(event) => {
              event.preventDefault();
              const digits = digitsOnly(event.clipboardData.getData("text"));
              setDisplay(formatGroupedDigits(digits));
              const numeric = digits ? Number(digits) : 0;
              onValueChange(numeric > 0 ? numeric : undefined);
            }}
          />
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
            تومان
          </span>
        </div>
      </div>

      {preview ? (
        <div className="rounded-xl border border-primary/15 bg-primary/5 px-3 py-2.5 text-sm font-semibold text-primary">
          {preview}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          {hint}
          <span className="mx-1 text-muted-foreground/70">·</span>
          به ازای هر {unitMeta.label}
        </p>
      )}
    </div>
  );
};
