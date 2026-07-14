"use client";

import { useEffect, useState } from "react";
import { Banknote } from "lucide-react";

import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

const digitsOnly = (value: string) => value.replace(/[^\d]/g, "");

const formatPriceDigits = (digits: string) => {
  if (!digits) return "";
  return Number(digits).toLocaleString("en-US");
};

type ProductPriceInputProps = {
  value?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  /** When true, input is locked and shows توافقی (separate from form pending disabled). */
  negotiable?: boolean;
  className?: string;
};

export const ProductPriceInput = ({
  value,
  onChange,
  disabled = false,
  negotiable = false,
  className,
}: ProductPriceInputProps) => {
  const [display, setDisplay] = useState(() => (value && value > 0 ? formatPriceDigits(String(value)) : ""));

  useEffect(() => {
    const next = value && value > 0 ? formatPriceDigits(String(Math.round(value))) : "";
    setDisplay((current) => (current.replace(/,/g, "") === String(value ?? "") ? current : next));
  }, [value]);

  const numericValue = Number(digitsOnly(display)) || 0;
  const locked = disabled || negotiable;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="relative" dir="ltr">
        <Banknote className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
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
          className="pl-10 text-left text-lg font-semibold tracking-wide"
          onChange={(event) => {
            const digits = digitsOnly(event.target.value);
            const formatted = formatPriceDigits(digits);
            setDisplay(formatted);
            onChange(Number(digits) || 0);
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
          <p className="mt-0.5 text-sm font-bold text-primary">
            {numericValue.toLocaleString("fa-IR")} تومان
            <span className="mx-2 text-muted-foreground">·</span>
            <span className="font-medium text-foreground">{formatCurrency(numericValue)}</span>
          </p>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">قیمت را به تومان وارد کنید</p>
      )}
    </div>
  );
};
