"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { DropZone } from "@/components/drop-zone";
import { Button } from "@/components/ui/button";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { AdminContentTagPicker } from "@/features/admin/components/admin-content-tag-picker.view";
import { AdminRichTextEditor } from "@/features/admin/components/admin-rich-text-editor.view";
import {
  AdminSelectField,
  AdminTextField,
  APPROVAL_OPTIONS,
  CONTENT_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";

type ContentTagOption = { id: number; name: string; slug: string };

type ArticleFormProps = {
  record?: Record<string, unknown>;
  isPending: boolean;
  mode: "create" | "edit";
  onSave: (body: Record<string, unknown>) => void;
};

const BLOG_PRIORITY_OPTIONS = [
  { value: "", label: "عادی" },
  { value: "1", label: "پیشنهاد ویژه (کاروسل)" },
  { value: "2", label: "ویژه امروز (اسپات‌لایت)" },
] as const;

export const ArticleForm = ({ record, isPending, mode, onSave }: ArticleFormProps) => {
  const [title, setTitle] = useState(String(record?.title ?? ""));
  const [excerpt, setExcerpt] = useState(String(record?.excerpt ?? ""));
  const [body, setBody] = useState(String(record?.body ?? ""));
  const [slug, setSlug] = useState(String(record?.slug ?? ""));
  const [status, setStatus] = useState(String(record?.status ?? "DRAFT"));
  const [approvalStatus, setApprovalStatus] = useState(String(record?.approvalStatus ?? "PENDING"));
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
    setTitle(String(record?.title ?? ""));
    setExcerpt(String(record?.excerpt ?? ""));
    setBody(String(record?.body ?? ""));
    setSlug(String(record?.slug ?? ""));
    setStatus(String(record?.status ?? "DRAFT"));
    setApprovalStatus(String(record?.approvalStatus ?? "PENDING"));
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
      tagIds,
      blogPriority: blogPriority ? Number(blogPriority) : null,
      coverFile,
      clearCover,
    };

    if (slug.trim()) payload.slug = slug.trim();
    if (mode === "edit") payload.approvalStatus = approvalStatus;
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
        label="اولویت نمایش در صفحه مقالات"
        value={blogPriority || null}
        onChange={(value) => setBlogPriority(value ?? "")}
        options={[...BLOG_PRIORITY_OPTIONS]}
      />

      <AdminSelectField
        label="وضعیت محتوا"
        value={status}
        onChange={(value) => setStatus(value ?? "DRAFT")}
        options={[...CONTENT_STATUS_OPTIONS]}
      />
      {mode === "edit" ? (
        <AdminSelectField
          label="وضعیت تأیید"
          value={approvalStatus}
          onChange={(value) => setApprovalStatus(value ?? "PENDING")}
          options={[...APPROVAL_OPTIONS]}
        />
      ) : null}

      <Button type="submit" className="w-full" disabled={isPending || !title.trim() || !body.trim()}>
        {isPending ? "در حال ذخیره..." : mode === "create" ? "ایجاد مقاله" : "ذخیره تغییرات"}
      </Button>
    </form>
  );
};
