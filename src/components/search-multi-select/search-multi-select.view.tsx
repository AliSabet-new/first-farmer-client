"use client";

import { useMemo, useState } from "react";
import { Check, ChevronLeft, Plus, Search } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { persianIncludes } from "@/lib/persian-search";
import { cn } from "@/lib/utils";

export type SearchMultiSelectOption = {
  id: string;
  label: string;
};

type SearchMultiSelectProps = {
  value: string[];
  onChange: (value: string[]) => void;
  options: SearchMultiSelectOption[];
  label?: string;
  hint?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  allowCustom?: boolean;
  maxItems?: number;
  disabled?: boolean;
  required?: boolean;
  className?: string;
};

const MULTI_PICK_HINT = "می‌توانید چند مورد را انتخاب کنید";

const SelectedChip = ({ label }: { label: string }) => (
  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
    <Check className="size-3 shrink-0" strokeWidth={3} />
    {label}
  </span>
);

export const SearchMultiSelect = ({
  value,
  onChange,
  options,
  label,
  hint,
  placeholder = "انتخاب کنید",
  searchPlaceholder = "جستجو...",
  allowCustom = true,
  maxItems = 20,
  disabled = false,
  required = false,
  className,
}: SearchMultiSelectProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selectedLabels = useMemo(() => {
    const byId = new Map(options.map((option) => [option.id, option.label]));
    return value.map((id) => byId.get(id) ?? id);
  }, [options, value]);

  const filtered = useMemo(() => {
    const normalized = query.trim();
    if (!normalized) return options;
    return options.filter(
      (option) =>
        persianIncludes(option.label, normalized) || persianIncludes(option.id, normalized),
    );
  }, [options, query]);

  const canAddCustom =
    allowCustom &&
    query.trim().length > 0 &&
    !options.some((option) => option.label === query.trim() || option.id === query.trim()) &&
    !value.includes(query.trim()) &&
    value.length < maxItems;

  const canConfirm = !required || value.length > 0;

  const toggle = (id: string) => {
    if (disabled) return;
    if (value.includes(id)) {
      onChange(value.filter((item) => item !== id));
      return;
    }
    if (value.length >= maxItems) return;
    onChange([...value, id]);
  };

  const addCustom = () => {
    const tag = query.trim();
    if (!tag || value.includes(tag) || value.length >= maxItems) return;
    onChange([...value, tag]);
    setQuery("");
  };

  return (
    <div className={cn("space-y-2", className)} dir="rtl">
      {label ? (
        <p className="flex items-center gap-1 text-sm font-medium text-foreground">
          {required ? <span className="text-destructive">*</span> : null}
          <span>{label}</span>
        </p>
      ) : null}
      {hint ? <p className="text-xs leading-5 text-muted-foreground">{hint}</p> : null}

      <Sheet
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
      >
        <SheetTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className={cn(
              "flex w-full min-h-12 items-center justify-between gap-3 rounded-2xl border bg-white px-3.5 py-3 text-right shadow-sm transition active:scale-[0.99]",
              disabled
                ? "cursor-not-allowed border-gray-100 opacity-60"
                : "border-gray-100 hover:border-emerald-200",
              value.length > 0 && "border-emerald-100",
            )}
          >
            <span className="min-w-0 flex-1">
              {value.length === 0 ? (
                <span className="text-sm text-gray-400">{placeholder}</span>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {selectedLabels.slice(0, 4).map((item) => (
                    <SelectedChip key={item} label={item} />
                  ))}
                  {selectedLabels.length > 4 ? (
                    <span className="rounded-full border border-emerald-500/20 bg-emerald-50/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                      +{(selectedLabels.length - 4).toLocaleString("fa-IR")}
                    </span>
                  ) : null}
                </div>
              )}
            </span>
            <ChevronLeft className="size-5 shrink-0 text-gray-300" />
          </button>
        </SheetTrigger>

        <SheetContent
          side="bottom"
          hideCloseButton
          className="mx-auto flex h-[88vh] max-h-[88vh] max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 p-0 pb-2 shadow-[0_-8px_40px_rgba(0,0,0,0.12)]"
        >
          <div className="mx-auto mt-2 h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
          <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-4 py-3">
            <div className="min-w-0 space-y-1">
              <h3 className="text-base font-bold">{label ?? placeholder}</h3>
              <p className="text-[11px] text-muted-foreground">{MULTI_PICK_HINT}</p>
            </div>
            <button
              type="button"
              disabled={!canConfirm}
              onClick={() => {
                if (!canConfirm) return;
                setOpen(false);
              }}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold transition",
                canConfirm
                  ? "bg-emerald-600 text-white"
                  : "cursor-not-allowed bg-gray-200 text-gray-400",
              )}
            >
              تأیید ({value.length.toLocaleString("fa-IR")})
            </button>
          </div>

          <div className="px-3 pb-2 pt-3">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                className="h-12 w-full rounded-2xl border border-gray-200 bg-gray-50 py-0 pr-10 pl-4 text-sm outline-none focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          </div>

          {value.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 border-b border-gray-50 px-3 pb-3">
              {selectedLabels.map((item, index) => (
                <button
                  key={`${item}-${index}`}
                  type="button"
                  onClick={() => toggle(value[index]!)}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"
                >
                  <Check className="size-3 shrink-0" strokeWidth={3} />
                  {item}
                </button>
              ))}
            </div>
          ) : null}

          <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
            {canAddCustom ? (
              <button
                type="button"
                onClick={addCustom}
                className="mb-1 flex w-full items-center gap-2 rounded-2xl px-4 py-3.5 text-right text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                <Plus className="size-4" />
                افزودن «{query.trim()}»
              </button>
            ) : null}

            {filtered.length === 0 && !canAddCustom ? (
              <p className="px-4 py-10 text-center text-sm text-muted-foreground">نتیجه‌ای یافت نشد</p>
            ) : (
              <ul className="space-y-1">
                {filtered.map((option) => {
                  const selected = value.includes(option.id);
                  return (
                    <li key={option.id}>
                      <button
                        type="button"
                        onClick={() => toggle(option.id)}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-right transition",
                          selected
                            ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200"
                            : "text-gray-800 active:bg-gray-50",
                        )}
                      >
                        <span className="truncate text-sm font-medium">{option.label}</span>
                        <span
                          className={cn(
                            "flex size-6 shrink-0 items-center justify-center rounded-full border",
                            selected
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "border-gray-200 bg-white text-transparent",
                          )}
                        >
                          <Check className="size-3.5" strokeWidth={3} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};
