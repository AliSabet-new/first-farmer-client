"use client";

import { useState } from "react";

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

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload: Record<string, unknown> = {
      name: name.trim(),
    };
    if (slug.trim()) payload.slug = slug.trim();
    onSave(payload);
  };

  const suggestSlug = () => {
    if (!name.trim()) return;
    setSlug(slugifyTagLabel(name));
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AdminTextField label="نام برچسب" value={name} onChange={setName} placeholder="مثلاً آموزش کشاورزی" />
      <div className="space-y-2">
        <AdminTextField
          label="اسلاگ (اختیاری)"
          value={slug}
          onChange={setSlug}
          dir="ltr"
          placeholder="amoozesh-keshavarzi"
        />
        <Button type="button" variant="outline" size="sm" onClick={suggestSlug} disabled={!name.trim()}>
          پیشنهاد اسلاگ از نام
        </Button>
      </div>
      {mode === "edit" && record ? (
        <p className="text-xs text-muted-foreground">
          استفاده: {(Number(record.articleCount) || 0).toLocaleString("fa-IR")} مقاله،{" "}
          {(Number(record.videoCount) || 0).toLocaleString("fa-IR")} ویدیو
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={isPending || !name.trim()}>
        {isPending ? "در حال ذخیره..." : mode === "create" ? "ایجاد برچسب" : "ذخیره تغییرات"}
      </Button>
    </form>
  );
};
