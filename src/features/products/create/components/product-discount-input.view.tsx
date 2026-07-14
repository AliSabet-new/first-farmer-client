"use client";

import { Percent } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type ProductDiscountInputProps = {
  value?: number;
  onChange: (value: number | undefined) => void;
  disabled?: boolean;
  className?: string;
};

/** Percent discount field — Persian UI, no browser SALE/listing-type autofill ghosts. */
export const ProductDiscountInput = ({
  value,
  onChange,
  disabled = false,
  className,
}: ProductDiscountInputProps) => {
  return (
    <div className={cn("relative", className)} dir="ltr">
      <Percent className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="text"
        inputMode="numeric"
        disabled={disabled}
        placeholder="مثلاً ۱۰"
        value={value ?? ""}
        name="listing-discount-percent"
        id="listing-discount-percent"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        data-1p-ignore
        data-lpignore="true"
        data-form-type="other"
        className="pl-10 pr-10 text-left text-base font-semibold tracking-wide"
        onChange={(event) => {
          const raw = event.target.value.replace(/[^\d]/g, "");
          if (raw === "") {
            onChange(undefined);
            return;
          }
          const next = Math.min(100, Number(raw));
          onChange(Number.isFinite(next) ? next : undefined);
        }}
      />
      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-muted-foreground">
        درصد
      </span>
    </div>
  );
};
