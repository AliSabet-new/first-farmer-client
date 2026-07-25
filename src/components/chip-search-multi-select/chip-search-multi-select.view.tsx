"use client";

import { useMemo, useState } from "react";
import { Check, ChevronLeft, Search } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export type ChipSearchOption = {
  id: string;
  label: string;
};

type ChipSearchMultiSelectProps = {
  value: string[];
  onChange: (value: string[]) => void;
  options: ChipSearchOption[];
  label?: string;
  hint?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
};

/** Compact trigger + searchable multi-select sheet for enum-like options (roles/scopes). */
export const ChipSearchMultiSelect = ({
  value,
  onChange,
  options,
  label,
  hint,
  placeholder = "انتخاب کنید",
  disabled = false,
  required = false,
}: ChipSearchMultiSelectProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selectedLabels = useMemo(
    () =>
      value
        .map((id) => options.find((option) => option.id === id)?.label)
        .filter((item): item is string => Boolean(item)),
    [options, value],
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter((option) => option.label.toLowerCase().includes(normalized));
  }, [options, query]);

  const toggle = (id: string) => {
    if (disabled) return;
    onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  };

  return (
    <div className="space-y-2" dir="rtl">
      {label ? (
        <p className="flex items-center gap-1 text-sm font-medium">
          {required ? <span className="text-destructive">*</span> : null}
          <span>{label}</span>
        </p>
      ) : null}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className={cn(
              "flex w-full min-h-12 items-center justify-between gap-3 rounded-2xl border bg-white px-3.5 py-3 text-right shadow-sm",
              value.length > 0 ? "border-emerald-100" : "border-gray-100",
            )}
          >
            <span className="min-w-0 flex-1">
              {selectedLabels.length === 0 ? (
                <span className="text-sm text-gray-400">{placeholder}</span>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {selectedLabels.map((item) => (
                    <span
                      key={item}
                      className="rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </span>
            <ChevronLeft className="size-5 text-gray-300" />
          </button>
        </SheetTrigger>

        <SheetContent
          side="bottom"
          hideCloseButton
          className="mx-auto flex h-[75vh] max-h-[75vh] max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 p-0"
        >
          <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-muted-foreground/30" />
          <div className="flex items-center justify-between px-4 py-3">
            <h3 className="font-bold">{label ?? placeholder}</h3>
            <button
              type="button"
              className="rounded-full bg-emerald-600 px-3 py-1.5 text-[12px] font-semibold text-white"
              onClick={() => setOpen(false)}
            >
              تأیید
            </button>
          </div>
          <div className="px-3 pb-2">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="جستجو..."
                className="h-11 w-full rounded-2xl border border-gray-200 bg-gray-50 pr-10 pl-3 text-sm outline-none focus:border-emerald-400 focus:bg-white"
              />
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
            <ul className="space-y-1">
              {filtered.map((option) => {
                const selected = value.includes(option.id);
                return (
                  <li key={option.id}>
                    <button
                      type="button"
                      onClick={() => toggle(option.id)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-sm",
                        selected ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200" : "",
                      )}
                    >
                      {option.label}
                      <span
                        className={cn(
                          "flex size-6 items-center justify-center rounded-full border",
                          selected
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-gray-200 text-transparent",
                        )}
                      >
                        <Check className="size-3.5" strokeWidth={3} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};
