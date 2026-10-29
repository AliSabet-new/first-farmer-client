"use client";

import { useEffect, useState } from "react";

import { DropZone } from "@/components/drop-zone";
import { Button } from "@/components/ui/button";
import { AdminTextField } from "@/features/admin/components/admin-form-fields.view";
import { slugifyTagLabel } from "@/features/admin/utils/tag.utils";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

type PodcastGroupFormProps = {
  record?: Record<string, unknown>;
  isPending: boolean;
  mode: "create" | "edit";
  onSave: (body: Record<string, unknown>) => void;
};

export const PodcastGroupForm = ({ record, isPending, mode, onSave }: PodcastGroupFormProps) => {
  const [title, setTitle] = useState(String(record?.title ?? ""));
  const [slug, setSlug] = useState(String(record?.slug ?? ""));
  const [description, setDescription] = useState(String(record?.description ?? ""));
  const [sortOrder, setSortOrder] = useState(String(record?.sortOrder ?? 0));
  const [isActive, setIsActive] = useState(record?.isActive !== false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [clearCover, setClearCover] = useState(false);

  useEffect(() => {
    setTitle(String(record?.title ?? ""));
    setSlug(String(record?.slug ?? ""));
    setDescription(String(record?.description ?? ""));
    setSortOrder(String(record?.sortOrder ?? 0));
    setIsActive(record?.isActive !== false);
    setCoverFile(null);
    setClearCover(false);
  }, [
    record?.id,
    record?.title,
    record?.slug,
    record?.description,
    record?.sortOrder,
    record?.isActive,
    record?.coverImagePath,
  ]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload: Record<string, unknown> = {
      title: title.trim(),
      description: description.trim() || null,
      sortOrder: Number.parseInt(sortOrder, 10) || 0,
      isActive,
      coverFile,
      clearCover,
    };
    if (slug.trim()) payload.slug = slug.trim();
    onSave(payload);
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AdminTextField
        label="نام گروه / سری پادکست"
        value={title}
        onChange={setTitle}
        placeholder="مثلاً گیاه‌پزشکی گلخانه"
        disabled={isPending}
      />

      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <AdminTextField
            label="اسلاگ"
            value={slug}
            onChange={setSlug}
            dir="ltr"
            placeholder="greenhouse-plant-health"
            disabled={isPending}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => title.trim() && setSlug(slugifyTagLabel(title))}
          disabled={!title.trim() || isPending}
        >
          از نام
        </Button>
      </div>

      <AdminTextField
        label="توضیح کوتاه"
        value={description}
        onChange={setDescription}
        placeholder="یک جمله درباره این سری پادکست"
        disabled={isPending}
      />

      <AdminTextField
        label="ترتیب نمایش"
        value={sortOrder}
        onChange={(next) => setSortOrder(next.replace(/[^\d]/g, ""))}
        dir="ltr"
        disabled={isPending}
      />

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
          disabled={isPending}
        />
        فعال در اپ
      </label>

      <div className="space-y-2">
        <DropZone
          label="کاور گروه (اختیاری)"
          value={coverFile}
          onChange={(file) => {
            setCoverFile(file);
            if (file) setClearCover(false);
          }}
          preview={
            clearCover
              ? null
              : typeof record?.coverImagePath === "string"
                ? resolveStorageUrl(record.coverImagePath)
                : null
          }
          accept="image/*"
          previewHeight="h-32"
        />
        {typeof record?.coverImagePath === "string" && record.coverImagePath && !clearCover ? (
          <label className="flex items-center gap-2 text-sm text-destructive">
            <input
              type="checkbox"
              checked={clearCover}
              onChange={(event) => {
                setClearCover(event.target.checked);
                if (event.target.checked) setCoverFile(null);
              }}
              disabled={isPending}
            />
            حذف کاور فعلی
          </label>
        ) : null}
      </div>

      <Button type="submit" className="w-full" disabled={isPending || title.trim().length < 2}>
        {isPending ? "در حال ذخیره…" : mode === "create" ? "ایجاد گروه" : "ذخیره تغییرات"}
      </Button>
    </form>
  );
};
