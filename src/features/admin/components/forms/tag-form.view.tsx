"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { AdminTextField } from "@/features/admin/components/admin-form-fields.view";
import { slugifyTagLabel } from "@/features/admin/utils/tag.utils";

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

  useEffect(() => {
    setName(String(record?.name ?? ""));
    setSlug(String(record?.slug ?? ""));
    setSortOrder(String(record?.sortOrder ?? 0));
    setDisplayStyle(String(record?.displayStyle ?? (record?.isBold ? "BOLD" : "AUTO")));
  }, [record?.id, record?.name, record?.slug, record?.sortOrder, record?.displayStyle, record?.isBold]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const style = displayStyle || "AUTO";
    const payload: Record<string, unknown> = {
      name: name.trim(),
      displayStyle: style,
      isBold: style === "BOLD",
      sortOrder: Number.parseInt(sortOrder, 10) || 0,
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

      {mode === "create" ? (
        <>
          <div className="space-y-2">
            <p className="text-sm font-semibold">نمایش اولیه در بلاگ</p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["BOLD", "بزرگ"],
                  ["NORMAL", "مربع"],
                  ["BANNER", "بنر"],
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
          </div>
          <AdminTextField
            label="اولویت"
            value={sortOrder}
            onChange={setSortOrder}
            dir="ltr"
            placeholder="0"
          />
        </>
      ) : (
        <p className="rounded-xl bg-muted/40 px-3 py-2 text-[12px] text-muted-foreground">
          برای تغییر بزرگ / مربع / بنر از کارت‌های صفحه اصلی استفاده کنید.
        </p>
      )}

      <Button type="submit" className="w-full" disabled={isPending || !name.trim()}>
        {isPending ? "در حال ذخیره..." : mode === "create" ? "ایجاد برچسب" : "ذخیره نام"}
      </Button>
    </form>
  );
};
