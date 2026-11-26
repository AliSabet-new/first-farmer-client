"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, Plus, Search, Tag, X } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Shimmer } from "@/components/ui/shimmer";
import { persianIncludes } from "@/lib/persian-search";
import { cn } from "@/lib/utils";
import { useAdminContentTags } from "@/features/admin/api/use-admin-content-tags.api";

type AdminContentTagPickerProps = {
  value: number[];
  onChange: (tagIds: number[]) => void;
  disabled?: boolean;
  variant?: "default" | "card";
  className?: string;
};

export const AdminContentTagPicker = ({
  value,
  onChange,
  disabled,
  variant = "default",
  className,
}: AdminContentTagPickerProps) => {
  const { data: availableTags = [], isLoading } = useAdminContentTags();
  const [query, setQuery] = useState("");

  const toggle = (tagId: number) => {
    if (disabled) return;
    onChange(value.includes(tagId) ? value.filter((id) => id !== tagId) : [...value, tagId]);
  };

  const selectedTags = useMemo(
    () =>
      value
        .map((tagId) => availableTags.find((item) => Number(item.id) === tagId))
        .filter((tag): tag is NonNullable<typeof tag> => tag != null),
    [availableTags, value],
  );

  const filteredTags = useMemo(() => {
    const normalized = query.trim();
    if (!normalized) return availableTags;
    return availableTags.filter(
      (tag) => persianIncludes(tag.name, normalized) || persianIncludes(tag.slug, normalized),
    );
  }, [availableTags, query]);

  const showSearch = availableTags.length > 5;

  const selectedCountBadge =
    value.length > 0 ? (
      <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-500/15">
        {value.length.toLocaleString("fa-IR")} انتخاب‌شده
      </span>
    ) : null;

  const newTagLink = (
    <Link
      href="/admin/tags"
      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border/80 bg-background px-3 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-emerald-500/30 hover:text-emerald-700"
    >
      <Plus className="size-3" />
      برچسب جدید
    </Link>
  );

  const selectedSection = (
    <div>
      {selectedTags.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {selectedTags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20"
            >
              {tag.name}
              <button
                type="button"
                disabled={disabled}
                onClick={() => toggle(Number(tag.id))}
                aria-label={`حذف ${tag.name}`}
                className="rounded-full p-0.5 transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-emerald-500/20 bg-emerald-500/[0.03] px-4 py-3 text-center text-xs text-muted-foreground">
          هنوز برچسبی انتخاب نشده — از لیست پایین انتخاب کنید
        </div>
      )}
    </div>
  );

  const tagsPool = (
    <div className="space-y-3">
      {showSearch ? (
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجوی برچسب…"
            disabled={disabled || isLoading}
            className="h-10 w-full rounded-xl border border-border/80 bg-background pe-3 ps-10 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-emerald-500/40 focus:ring-2 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>
      ) : null}

      {isLoading ? (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Shimmer key={index} className="h-8 w-20 rounded-full" delayMs={index * 40} />
          ))}
        </div>
      ) : availableTags.length === 0 ? (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3 text-xs leading-6 text-amber-900">
          هنوز برچسبی تعریف نشده.
          <Link href="/admin/tags" className="ms-1 font-semibold underline-offset-2 hover:underline">
            اولین برچسب را بسازید
          </Link>
        </div>
      ) : filteredTags.length === 0 ? (
        <p className="py-2 text-center text-xs text-muted-foreground">برچسبی با این عبارت پیدا نشد.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {filteredTags.map((tag) => {
            const tagId = Number(tag.id);
            const selected = value.includes(tagId);

            return (
              <button
                key={tagId}
                type="button"
                disabled={disabled}
                onClick={() => toggle(tagId)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                  selected
                    ? "border-emerald-600/30 bg-emerald-500/10 text-emerald-800 shadow-sm ring-1 ring-emerald-500/15"
                    : "border-border/80 bg-background text-muted-foreground hover:border-emerald-500/25 hover:bg-emerald-500/[0.04] hover:text-foreground",
                  disabled && "cursor-not-allowed opacity-60",
                )}
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded-full border transition-colors",
                    selected
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-border/80 bg-muted/40 text-transparent",
                  )}
                >
                  <Check className="size-2.5" strokeWidth={3} />
                </span>
                {tag.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  if (variant === "card") {
    return (
      <Accordion
        type="single"
        collapsible
        className={cn(
          "rounded-2xl border border-border/70 bg-card shadow-sm",
          className,
        )}
      >
        <AccordionItem value="tags" className="border-none px-4">
          <AccordionTrigger type="button" className="py-4 hover:no-underline">
            <div className="flex min-w-0 flex-1 items-start gap-3 text-right">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                <Tag className="size-4" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">برچسب‌ها</h3>
                  {selectedCountBadge}
                </div>
                <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                  برای فیلتر مجله، کارت‌های مقاله و نوار خبر صفحه اصلی استفاده می‌شود.
                </p>
              </div>
            </div>
          </AccordionTrigger>

          <AccordionContent className="space-y-4 pb-4">
            <div className="flex justify-end">{newTagLink}</div>
            {selectedSection}
            {tagsPool}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <Tag className="size-4" />
          </span>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-foreground">برچسب‌ها</p>
              {selectedCountBadge}
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              برای فیلتر مجله، کارت‌های مقاله و نوار خبر صفحه اصلی استفاده می‌شود.
            </p>
          </div>
        </div>
        {newTagLink}
      </div>
      {selectedSection}
      {tagsPool}
    </div>
  );
};
