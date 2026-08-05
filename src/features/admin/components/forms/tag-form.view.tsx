"use client";

import { useEffect, useState } from "react";

import { DropZone } from "@/components/drop-zone";
import { Button } from "@/components/ui/button";
import { AdminTextField } from "@/features/admin/components/admin-form-fields.view";
import { slugifyTagLabel } from "@/features/admin/utils/tag.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

type TagFormProps = {
  record?: Record<string, unknown>;
  isPending: boolean;
  mode: "create" | "edit";
  onSave: (body: Record<string, unknown>) => void;
};

export const TagForm = ({ record, isPending, mode, onSave }: TagFormProps) => {
  const [name, setName] = useState(String(record?.name ?? ""));
  const [slug, setSlug] = useState(String(record?.slug ?? ""));
  const [sortOrder, setSortOrder] = useState(String(record?.sortOrder ?? 0));
  const [displayStyle, setDisplayStyle] = useState(
    String(record?.displayStyle ?? (record?.isBold ? "BOLD" : "AUTO")),
  );
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [clearIcon, setClearIcon] = useState(false);

  useEffect(() => {
    setName(String(record?.name ?? ""));
    setSlug(String(record?.slug ?? ""));
    setSortOrder(String(record?.sortOrder ?? 0));
    setDisplayStyle(String(record?.displayStyle ?? (record?.isBold ? "BOLD" : "AUTO")));
    setIconFile(null);
    setClearIcon(false);
  }, [record?.id, record?.name, record?.slug, record?.sortOrder, record?.displayStyle, record?.isBold, record?.icon]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const style = displayStyle || "AUTO";
    const payload: Record<string, unknown> = {
      name: name.trim(),
      displayStyle: style,
      isBold: style === "BOLD",
      sortOrder: Number.parseInt(sortOrder, 10) || 0,
      iconFile,
      clearIcon,
    };
    if (slug.trim()) payload.slug = slug.trim();
    onSave(payload);
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AdminTextField
        label="نام برچسب"
        value={name}
        onChange={setName}
        placeholder="مثلاً آموزش کشاورزی"
      />

      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <AdminTextField
            label="اسلاگ"
            value={slug}
            onChange={setSlug}
            dir="ltr"
            placeholder="amoozesh-keshavarzi"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => name.trim() && setSlug(slugifyTagLabel(name))}
          disabled={!name.trim()}
        >
          از نام
        </Button>
      </div>

      <div className="space-y-2">
        <DropZone
          label="آیکن تایل (وسط کارت)"
          value={iconFile}
          onChange={(file) => {
            setIconFile(file);
            if (file) setClearIcon(false);
          }}
          preview={
            clearIcon
              ? null
              : typeof record?.icon === "string"
                ? resolveStorageUrl(record.icon)
                : null
          }
          accept="image/*"
          previewHeight="h-24"
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={clearIcon}
            onChange={(event) => {
              setClearIcon(event.target.checked);
              if (event.target.checked) setIconFile(null);
            }}
          />
          حذف آیکن فعلی
        </label>
        <p className="text-[11px] leading-5 text-muted-foreground">
          اگر آیکن بگذارید، در وسط کارت موزاییک بلاگ نمایش داده می‌شود. آیکن پخش فقط برای تگ ویدیو است.
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold">نمایش در موزاییک بلاگ</p>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["BOLD", "بزرگ"],
              ["NORMAL", "مربع"],
              ["BANNER", "تمام‌عرض"],
              ["AUTO", "خودکار"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setDisplayStyle(value)}
              className={
                displayStyle === value
                  ? "rounded-xl border border-emerald-600 bg-emerald-50 px-3 py-2.5 text-[13px] font-bold text-emerald-900"
                  : "rounded-xl border border-border px-3 py-2.5 text-[13px] font-medium hover:bg-muted/40"
              }
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-[11px] leading-5 text-muted-foreground">
          تمام‌عرض تایل را به صورت بنر افقی در صفحه بلاگ نشان می‌دهد.
        </p>
      </div>

      <AdminTextField
        label="اولویت"
        value={sortOrder}
        onChange={setSortOrder}
        dir="ltr"
        placeholder="0"
      />

      <Button type="submit" className="w-full" disabled={isPending || !name.trim()}>
        {isPending ? "در حال ذخیره..." : mode === "create" ? "ایجاد برچسب" : "ذخیره"}
      </Button>
    </form>
  );
};
