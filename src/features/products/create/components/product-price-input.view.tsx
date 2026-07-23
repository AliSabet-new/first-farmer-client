"use client";

import { useEffect, useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import { digitsOnly, formatCurrency, formatGroupedDigits } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

type ProductPriceInputProps = {
  value?: number | null;
  onChange: (value: number) => void;
  disabled?: boolean;
  /** When true, input is locked and shows توافقی (separate from form pending disabled). */
  negotiable?: boolean;
  className?: string;
};

const toDisplay = (value?: number | null) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0
    ? formatGroupedDigits(String(Math.round(numeric)))
    : "";
};

const toAmount = (raw: string) => {
  const digits = digitsOnly(raw);
  return digits ? Number(digits) : 0;
};

export const ProductPriceInput = ({
  value,
  onChange,
  disabled = false,
  negotiable = false,
  className,
}: ProductPriceInputProps) => {
  const focusedRef = useRef(false);
  const [display, setDisplay] = useState(() => toDisplay(value));

  useEffect(() => {
    // While typing, never overwrite local text from parent (avoids snap-back).
    if (focusedRef.current) return;
    setDisplay(toDisplay(value));
  }, [value]);

  const numericValue = toAmount(display);
  const locked = disabled || negotiable;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="relative" dir="ltr">
        <Input
          type="text"
          inputMode="numeric"
          disabled={locked}
          placeholder={negotiable ? "توافقی" : "0"}
          value={negotiable ? "" : display}
          name="listing-price-toman"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          data-1p-ignore
          data-lpignore="true"
          data-form-type="other"
          className="text-left text-lg font-semibold tracking-wide tabular-nums"
          onFocus={() => {
            focusedRef.current = true;
          }}
          onBlur={() => {
            focusedRef.current = false;
            const numeric = toAmount(display);
            onChange(numeric);
            setDisplay(toDisplay(numeric));
          }}
          onChange={(event) => {
            const digits = digitsOnly(event.target.value);
            setDisplay(formatGroupedDigits(digits));
            onChange(digits ? Number(digits) : 0);
          }}
          onPaste={(event) => {
            event.preventDefault();
            const digits = digitsOnly(event.clipboardData.getData("text"));
            setDisplay(formatGroupedDigits(digits));
            onChange(digits ? Number(digits) : 0);
          }}
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
          {negotiable ? "توافقی" : "تومان"}
        </span>
      </div>

      {negotiable ? (
        <p className="text-xs font-medium text-muted-foreground">قیمت توافقی — مبلغی وارد نمی‌شود</p>
      ) : numericValue > 0 ? (
        <div className="rounded-xl border border-primary/15 bg-primary/5 px-3 py-2.5">
          <p className="text-xs text-muted-foreground">مبلغ وارد شده</p>
          <p className="mt-0.5 text-sm font-bold text-primary tabular-nums" dir="ltr">
            {formatCurrency(numericValue)} تومان
          </p>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">قیمت را به تومان وارد کنید</p>
      )}
    </div>
  );
};
