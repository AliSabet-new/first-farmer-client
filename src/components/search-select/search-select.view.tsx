"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ImageIcon } from "lucide-react";

import { Image } from "@/components/app-image";
import { MobileSearchListPanel } from "@/components/mobile-search-picker";
import { Shimmer } from "@/components/ui/shimmer";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import type { SearchSelectProps } from "@/components/search-select/types";

export const SearchSelect = <TItem, TValueKey extends keyof TItem>({
  data,
  value,
  onChange,
  config,
  placeholder = "یک گزینه انتخاب کنید",
  emptyState = "نتیجه‌ای یافت نشد",
  searchPlaceholder = "جستجو...",
  label,
  disabled = false,
  className,
  isLoading = false,
  loadingText = "در حال بارگذاری...",
  onOpenChange,
  onSearchChange,
  filterLocally,
  displayLabel: displayLabelOverride,
}: SearchSelectProps<TItem, TValueKey>) => {
  const [open, setOpen] = useState(false);
  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  const selectedItem = useMemo(() => {
    const normalizedValue = value == null || value === "" ? "" : String(value);
    return (
      data.find((item) => String(item[config.valueField] ?? "") === normalizedValue) ??
      null
    );
  }, [data, value, config.valueField]);

  const displayLabel = useMemo(() => {
    if (displayLabelOverride?.trim()) return displayLabelOverride;

    if (!selectedItem) return null;

    if (config.getOptionLabel) {
      const optionLabel = config.getOptionLabel(selectedItem);
      if (typeof optionLabel === "string" && optionLabel.trim()) return optionLabel;
      if (optionLabel != null) return String(optionLabel);
    }

    const raw = selectedItem[config.valueField];
    return raw == null || raw === "" ? null : String(raw);
  }, [displayLabelOverride, selectedItem, config]);

  const showImages = Boolean(config.getOptionImageUrl);
  const selectedImageUrl = selectedItem
    ? config.getOptionImageUrl?.(selectedItem) ?? null
    : null;

  const options = useMemo(
    () =>
      data.map((item) => ({
        id: item[config.valueField] as number | string,
        label: config.getOptionLabel
          ? String(config.getOptionLabel(item) ?? item[config.valueField])
          : String(item[config.valueField]),
        imageUrl: config.getOptionImageUrl
          ? (config.getOptionImageUrl(item) ?? null)
          : undefined,
      })),
    [data, config],
  );

  return (
    <div className={cn("space-y-2", className)} dir="rtl">
      {label ? <span className="text-sm font-medium text-foreground">{label}</span> : null}

      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-2xl border bg-white px-3 py-2.5 text-right shadow-sm transition active:scale-[0.99]",
              disabled
                ? "cursor-not-allowed border-gray-100 opacity-60"
                : "border-gray-100 hover:border-emerald-200 active:bg-gray-50/80",
              displayLabel && !disabled && "border-emerald-100",
            )}
          >
            <span className="flex min-w-0 flex-1 items-center gap-3">
              {showImages ? (
                <span className="relative size-10 shrink-0 overflow-hidden rounded-xl bg-muted">
                  {selectedImageUrl ? (
                    <Image
                      src={selectedImageUrl}
                      alt=""
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex size-full items-center justify-center text-muted-foreground">
                      <ImageIcon className="size-4" />
                    </span>
                  )}
                </span>
              ) : null}
              <span className="min-w-0 flex-1">
                {isLoading && !open ? (
                  <Shimmer className="h-4 w-32" aria-hidden />
                ) : (
                  <span
                    className={cn(
                      "block truncate text-sm font-semibold",
                      displayLabel ? "text-gray-900" : "text-gray-400",
                    )}
                  >
                    {displayLabel ?? placeholder}
                  </span>
                )}
              </span>
            </span>
            <ChevronLeft className="h-5 w-5 shrink-0 text-gray-300" />
          </button>
        </SheetTrigger>

        <SheetContent
          side="bottom"
          hideCloseButton
          className="mx-auto flex h-[88vh] max-h-[88vh] max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 p-0 pb-2 shadow-[0_-8px_40px_rgba(0,0,0,0.12)]"
        >
          <div className="mx-auto mt-2 h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
          <MobileSearchListPanel
            title={label ?? placeholder}
            onBack={() => handleOpenChange(false)}
            options={options}
            selectedId={value as number | string | null | undefined}
            searchPlaceholder={searchPlaceholder}
            emptyText={emptyState}
            isLoading={isLoading}
            loadingText={loadingText}
            onSelect={(option) => {
              const matchedItem =
                data.find(
                  (item) =>
                    String(item[config.valueField] ?? "") === String(option.id ?? ""),
                ) ?? null;
              onChange?.(option.id as TItem[TValueKey], matchedItem);
              handleOpenChange(false);
            }}
            onSearchChange={onSearchChange}
            filterLocally={filterLocally}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
};
