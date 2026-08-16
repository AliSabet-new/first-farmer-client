"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Image } from "@/components/app-image";

import { DropZone } from "@/components/drop-zone";
import { PersianDateTimePicker } from "@/components/persian-datetime-picker/persian-datetime-picker.view";
import { Button } from "@/components/ui/button";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { AdminContentTagPicker } from "@/features/admin/components/admin-content-tag-picker.view";
import {
  AdminSelectField,
  AdminTextField,
  CONTENT_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { ARTICLE_BLOG_PRIORITY_OPTIONS } from "@/features/articles/article-priority.constants";

const AdminRichTextEditor = dynamic(
  () =>
    import("@/features/admin/components/admin-ckeditor.view").then(
      (module) => module.AdminRichTextEditor,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[280px] items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-sm text-muted-foreground">
        در حال بارگذاری ویرایشگر…
      </div>
    ),
  },
);

const toIsoStringOrEmpty = (value?: unknown) => {
  if (!value) return "";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
};

type ContentTagOption = { id: number; name: string; slug: string };

type ArticleFormProps = {
  record?: Record<string, unknown>;
  isPending: boolean;
  mode: "create" | "edit";
  onSave: (body: Record<string, unknown>) => void;
};

export const ArticleForm = ({ record, isPending, mode, onSave }: ArticleFormProps) => {
  const hydratedRecordIdRef = useRef<number | null>(null);
  const [title, setTitle] = useState(String(record?.title ?? ""));
  const [excerpt, setExcerpt] = useState(String(record?.excerpt ?? ""));
  const [body, setBody] = useState(String(record?.body ?? ""));
  const [slug, setSlug] = useState(String(record?.slug ?? ""));
  const [status, setStatus] = useState(String(record?.status ?? "DRAFT"));
  const [publishedAt, setPublishedAt] = useState(toIsoStringOrEmpty(record?.publishedAt));
  const [blogPriority, setBlogPriority] = useState(
    record?.blogPriority != null ? String(record.blogPriority) : "",
  );
  const [tagIds, setTagIds] = useState<number[]>(
    Array.isArray(record?.tags)
      ? (record.tags as ContentTagOption[]).map((tag) => Number(tag.id)).filter((id) => id > 0)
      : [],
  );
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [clearCover, setClearCover] = useState(false);

  const existingCoverUrl =
    !clearCover && typeof record?.coverImagePath === "string"
      ? resolveStorageUrl(record.coverImagePath)
      : null;

  useEffect(() => {
    const recordId = Number(record?.id);
    if (!Number.isFinite(recordId) || recordId <= 0) return;
    if (hydratedRecordIdRef.current === recordId) return;
    hydratedRecordIdRef.current = recordId;

    setTitle(String(record?.title ?? ""));
    setExcerpt(String(record?.excerpt ?? ""));
    setBody(String(record?.body ?? ""));
    setSlug(String(record?.slug ?? ""));
    setStatus(String(record?.status ?? "DRAFT"));
    setPublishedAt(toIsoStringOrEmpty(record?.publishedAt));
    setBlogPriority(record?.blogPriority != null ? String(record.blogPriority) : "");
    setTagIds(
      Array.isArray(record?.tags)
        ? (record.tags as ContentTagOption[]).map((tag) => Number(tag.id)).filter((id) => id > 0)
        : [],
    );
    setCoverFile(null);
    setClearCover(false);
  }, [record]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const payload: Record<string, unknown> = {
      title: title.trim(),
      excerpt: excerpt.trim() || null,
      body: body.trim(),
      status,
      publishedAt: status === "PUBLISHED" ? publishedAt || null : null,
      tagIds,
      blogPriority: blogPriority && Number(blogPriority) >= 1 ? Number(blogPriority) : null,
      coverFile,
      clearCover,
    };

    if (slug.trim()) payload.slug = slug.trim();
    onSave(payload);
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AdminTextField label="عنوان" value={title} onChange={setTitle} placeholder="عنوان مقاله" />
      <AdminTextField label="اسلاگ (اختیاری)" value={slug} onChange={setSlug} dir="ltr" placeholder="my-article-slug" />
      <AdminTextField
        label="خلاصه"
        value={excerpt}
        onChange={setExcerpt}
        placeholder="خلاصه کوتاه برای کارت‌ها و پیش‌نمایش"
      />

      <AdminRichTextEditor value={body} onChange={setBody} disabled={isPending} />

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-900">تصویر کاور</label>
        {existingCoverUrl ? (
          <div className="relative aspect-[16/10] max-h-48 overflow-hidden rounded-xl border">
            <Image src={existingCoverUrl} alt={title || "کاور"} fill className="object-cover" unoptimized />
          </div>
        ) : null}
        <DropZone
          accept="image/*"
          disabled={isPending}
          value={coverFile}
          onChange={(file) => {
            setCoverFile(file);
            if (file) setClearCover(false);
          }}
          label="انتخاب تصویر کاور"
        />
        {existingCoverUrl ? (
          <Button type="button" variant="outline" size="sm" onClick={() => setClearCover(true)}>
            حذف کاور فعلی
          </Button>
        ) : null}
      </div>

      <AdminContentTagPicker value={tagIds} onChange={setTagIds} disabled={isPending} />

      <AdminSelectField
        label="اولویت نمایش (وبلاگ / اخبار فوری)"
        value={blogPriority}
        onChange={(value) => setBlogPriority(value ?? "")}
        options={[...ARTICLE_BLOG_PRIORITY_OPTIONS]}
      />

      <AdminSelectField
        label="وضعیت محتوا"
        value={status}
        onChange={(value) => setStatus(value ?? "DRAFT")}
        options={[...CONTENT_STATUS_OPTIONS]}
      />

      {status === "PUBLISHED" ? (
        <div className="space-y-1">
          <PersianDateTimePicker
            label="زمان انتشار در سایت"
            value={publishedAt || null}
            onChange={setPublishedAt}
            onClear={() => setPublishedAt("")}
          />
          <p className="text-xs text-muted-foreground">
            خالی = انتشار فوری. با زمان آینده، مقاله تا آن لحظه در سایت دیده نمی‌شود.
          </p>
        </div>
      ) : null}

      <Button type="submit" className="w-full" disabled={isPending || !title.trim() || !body.trim()}>
        {isPending ? "در حال ذخیره..." : mode === "create" ? "ایجاد مقاله" : "ذخیره تغییرات"}
      </Button>
    </form>
  );
};
