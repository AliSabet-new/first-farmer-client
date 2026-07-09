"use client";

import Link from "next/link";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useAdminContentTags } from "@/features/admin/api/use-admin-content-tags.api";

type AdminContentTagPickerProps = {
  value: number[];
  onChange: (tagIds: number[]) => void;
  disabled?: boolean;
};

export const AdminContentTagPicker = ({ value, onChange, disabled }: AdminContentTagPickerProps) => {
  const { data: availableTags = [], isLoading } = useAdminContentTags();

  const toggle = (tagId: number) => {
    if (disabled) return;
    onChange(value.includes(tagId) ? value.filter((id) => id !== tagId) : [...value, tagId]);
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-900">برچسب‌ها</label>
      <p className="text-xs text-muted-foreground">
        برچسب‌ها را از{" "}
        <Link href="/admin/tags" className="text-primary underline-offset-2 hover:underline">
          مدیریت برچسب‌ها
        </Link>{" "}
        انتخاب کنید.
      </p>

      {isLoading ? (
        <p className="text-xs text-muted-foreground">در حال بارگذاری برچسب‌ها…</p>
      ) : availableTags.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {availableTags.map((tag) => {
            const tagId = Number(tag.id);
            const selected = value.includes(tagId);
            return (
              <button
                key={tagId}
                type="button"
                disabled={disabled}
                onClick={() => toggle(tagId)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs transition-colors",
                  selected
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-gray-200 bg-white text-gray-600 hover:border-gray-300",
                  disabled && "cursor-not-allowed opacity-60",
                )}
              >
                {tag.name}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-amber-700">هنوز برچسبی تعریف نشده. ابتدا از بخش برچسب‌ها یکی بسازید.</p>
      )}

      {value.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {value.map((tagId) => {
            const tag = availableTags.find((item) => Number(item.id) === tagId);
            if (!tag) return null;
            return (
              <span
                key={tagId}
                className="inline-flex items-center gap-1 rounded-full bg-gray-900 px-2.5 py-1 text-[11px] text-white"
              >
                {tag.name}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => toggle(tagId)}
                  aria-label="حذف برچسب"
                >
                  <X className="size-3" />
                </button>
              </span>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
