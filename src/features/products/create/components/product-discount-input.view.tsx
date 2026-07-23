"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Percent } from "lucide-react";

import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

type ProductDiscountInputProps = {
  value?: number | null;
  /** Prefer `null` when cleared — RHF often ignores `undefined` and keeps the old value. */
  onChange: (value: number | null) => void;
  /** Original price — used to preview the amount after discount. */
  price?: number | null;
  disabled?: boolean;
  className?: string;
};

const toDisplay = (value?: number | null) => {
  if (value == null) return "";
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) return "";
  return String(Math.min(100, Math.round(numeric)));
};

/** Percent discount field — Persian UI, no browser SALE/listing-type autofill ghosts. */
export const ProductDiscountInput = ({
  value,
  onChange,
  price,
  disabled = false,
  className,
}: ProductDiscountInputProps) => {
  const focusedRef = useRef(false);
  const [display, setDisplay] = useState(() => toDisplay(value));

  useEffect(() => {
    if (focusedRef.current) return;
    setDisplay(toDisplay(value));
  }, [value]);

  const discountPercent = useMemo(() => {
    const numeric = Number(value);
    if (!Number.isFinite(numeric) || numeric <= 0) return null;
    return Math.min(100, numeric);
  }, [value]);

  const discountedPrice = useMemo(() => {
    const base = Number(price);
    if (discountPercent == null || !Number.isFinite(base) || base <= 0) return null;
    return Math.max(0, Math.round(base * (1 - discountPercent / 100)));
  }, [price, discountPercent]);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="relative" dir="ltr">
        <Percent className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          inputMode="numeric"
          disabled={disabled}
          placeholder="مثلاً ۱۰"
          value={display}
          name="listing-discount-percent"
          id="listing-discount-percent"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          data-1p-ignore
          data-lpignore="true"
          data-form-type="other"
          className="pl-10 pr-10 text-left text-base font-semibold tracking-wide"
          onFocus={() => {
            focusedRef.current = true;
          }}
          onBlur={() => {
            focusedRef.current = false;
            if (display === "") {
              onChange(null);
              setDisplay("");
              return;
            }
            const next = Math.min(100, Number(display));
            if (!Number.isFinite(next) || next <= 0) {
              onChange(null);
              setDisplay("");
              return;
            }
            onChange(next);
            setDisplay(String(next));
          }}
          onChange={(event) => {
            const raw = event.target.value.replace(/[^\d]/g, "");
            if (raw === "") {
              setDisplay("");
              onChange(null);
              return;
            }
            const next = Math.min(100, Number(raw));
            if (!Number.isFinite(next)) {
              setDisplay("");
              onChange(null);
              return;
            }
            setDisplay(String(next));
            onChange(next);
          }}
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
          درصد
        </span>
      </div>

      {discountedPrice != null && discountPercent != null ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
          <p className="text-xs text-emerald-800/80">قیمت پس از تخفیف ({discountPercent}٪)</p>
          <div className="mt-1 flex flex-wrap items-baseline gap-2" dir="ltr">
            <p className="text-sm font-bold text-emerald-800 tabular-nums">
              {formatCurrency(discountedPrice)} تومان
            </p>
            <p className="text-xs text-muted-foreground line-through tabular-nums">
              {formatCurrency(Number(price))} تومان
            </p>
          </div>
        </div>
      ) : discountPercent != null ? (
        <p className="text-xs text-muted-foreground">برای نمایش قیمت نهایی، ابتدا قیمت را وارد کنید</p>
      ) : null}
    </div>
  );
};
