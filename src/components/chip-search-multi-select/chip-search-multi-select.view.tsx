"use client";

import { useMemo, useState } from "react";
import { Check, ChevronLeft } from "lucide-react";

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

export type ChipSearchOptionGroup = {
  title: string;
  options: ChipSearchOption[];
};

type ChipSearchMultiSelectProps = {
  value: string[];
  onChange: (value: string[]) => void;
  options?: ChipSearchOption[];
  groups?: ChipSearchOptionGroup[];
  label?: string;
  hint?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  /** When set, selection cannot grow past this size (deselection still allowed). */
  maxItems?: number;
  /** Fallback label for stored ids missing from options (e.g. legacy PACKHOUSE → سورتینگ). */
  resolveLabel?: (id: string) => string | undefined;
  /** Raise overlay above a parent sheet (e.g. proposal sheet). */
  overlayClassName?: string;
  contentClassName?: string;
};

const MULTI_PICK_HINT = "می‌توانید چند مورد را انتخاب کنید";

const SelectedChip = ({ label }: { label: string }) => (
  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
    <Check className="size-3 shrink-0" strokeWidth={3} />
    {label}
  </span>
);

/** Compact trigger + multi-select sheet for short enum-like option lists. */
export const ChipSearchMultiSelect = ({
  value,
  onChange,
  options = [],
  groups,
  label,
  hint,
  placeholder = "انتخاب کنید",
  disabled = false,
  required = false,
  maxItems,
  resolveLabel,
  overlayClassName,
  contentClassName,
}: ChipSearchMultiSelectProps) => {
  const [open, setOpen] = useState(false);

  const flatOptions = useMemo(
    () => (groups?.length ? groups.flatMap((group) => group.options) : options),
    [groups, options],
  );

  const selectedLabels = useMemo(
    () =>
      value
        .map((id) => flatOptions.find((option) => option.id === id)?.label ?? resolveLabel?.(id))
        .filter((item): item is string => Boolean(item)),
    [flatOptions, resolveLabel, value],
  );

  const displayGroups = useMemo(() => {
    if (groups?.length) return groups.filter((group) => group.options.length > 0);
    return options.length > 0 ? [{ title: "", options }] : [];
  }, [groups, options]);

  const atMax = maxItems != null && value.length >= maxItems;
  const canConfirm = !required || value.length > 0;

  const toggle = (id: string) => {
    if (disabled) return;
    if (value.includes(id)) {
      onChange(value.filter((item) => item !== id));
      return;
    }
    if (atMax) {
      if (maxItems === 1) {
        onChange([id]);
      }
      return;
    }
    onChange([...value, id]);
  };

  const pickHint =
    maxItems === 1
      ? "یک مورد را انتخاب کنید"
      : maxItems != null
        ? `حداکثر ${maxItems.toLocaleString("fa-IR")} مورد قابل انتخاب است`
        : MULTI_PICK_HINT;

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
                    <SelectedChip key={item} label={item} />
                  ))}
                </div>
              )}
            </span>
            <ChevronLeft className="size-5 shrink-0 text-gray-300" />
          </button>
        </SheetTrigger>

        <SheetContent
          side="bottom"
          hideCloseButton
          overlayClassName={overlayClassName}
          className={cn(
            "mx-auto flex max-h-[75vh] max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 p-0",
            contentClassName,
          )}
        >
          <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-muted-foreground/30" />
          <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-4 py-3">
            <div className="min-w-0 space-y-1">
              <h3 className="font-bold">{label ?? placeholder}</h3>
              <p className="text-[11px] text-muted-foreground">{pickHint}</p>
            </div>
            <button
              type="button"
              disabled={!canConfirm}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold transition",
                canConfirm
                  ? "bg-emerald-600 text-white"
                  : "cursor-not-allowed bg-gray-200 text-gray-400",
              )}
              onClick={() => {
                if (!canConfirm) return;
                setOpen(false);
              }}
            >
              تأیید
              {value.length > 0 ? ` (${value.length.toLocaleString("fa-IR")})` : null}
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4 pt-2">
            <ul className="space-y-3">
              {displayGroups.map((group) => (
                <li key={group.title || "default"} className="space-y-1">
                  {group.title ? (
                    <p className="px-2 pt-1 text-[12px] font-bold text-secondary">
                      {group.title}
                    </p>
                  ) : null}
                  <ul className="space-y-1">
                    {group.options.map((option) => {
                      const selected = value.includes(option.id);
                      const blocked = maxItems !== 1 && atMax && !selected;
                      return (
                        <li key={option.id}>
                          <button
                            type="button"
                            onClick={() => toggle(option.id)}
                            disabled={blocked}
                            className={cn(
                              "flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-sm",
                              selected ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200" : "",
                              blocked ? "cursor-not-allowed opacity-40" : "",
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
                </li>
              ))}
            </ul>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};
