"use client";

import { useState } from "react";
import { Image } from "@/components/app-image";

import { toast } from "sonner";

import { DropZone } from "@/components/drop-zone";
import { PersianDateTimePicker } from "@/components/persian-datetime-picker/persian-datetime-picker.view";
import { Button } from "@/components/ui/button";
import { AdminContentTagPicker } from "@/features/admin/components/admin-content-tag-picker.view";
import {
  AdminSelectField,
  AdminTextField,
} from "@/features/admin/components/admin-form-fields.view";
import { ARTICLE_BLOG_PRIORITY_OPTIONS } from "@/features/articles/article-priority.constants";

const PLACEHOLDER_BODY = "<p>متن مقاله در اینجا قرار می‌گیرد</p>";

type ArticleCreateFormProps = {
  isPending: boolean;
  onSubmit: (body: Record<string, unknown>) => void;
};

export const ArticleCreateForm = ({ isPending, onSubmit }: ArticleCreateFormProps) => {
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [publishedAt, setPublishedAt] = useState("");
  const [blogPriority, setBlogPriority] = useState("");
  const [tagIds, setTagIds] = useState<number[]>([]);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3) {
      toast.error("عنوان باید حداقل ۳ کاراکتر باشد.");
      return;
    }

    onSubmit({
      title: trimmedTitle,
      excerpt: excerpt.trim() || null,
      body: PLACEHOLDER_BODY,
      status: "DRAFT",
      publishedAt: publishedAt || null,
      tagIds,
      blogPriority: blogPriority && Number(blogPriority) >= 1 ? Number(blogPriority) : null,
      coverFile,
    });
  };

  return (
    <form className="mx-auto max-w-2xl space-y-4" onSubmit={handleSubmit}>
      <PersianDateTimePicker
        label="تاریخ و زمان انتشار"
        value={publishedAt || null}
        onChange={setPublishedAt}
        onClear={() => setPublishedAt("")}
      />
      <p className="text-xs text-muted-foreground">
        اختیاری — با زمان آینده، مقاله پس از انتشار تا آن لحظه در سایت دیده نمی‌شود.
      </p>

      <AdminSelectField
        label="نوع / اولویت نمایش"
        value={blogPriority}
        onChange={(value) => setBlogPriority(value ?? "")}
        options={[...ARTICLE_BLOG_PRIORITY_OPTIONS]}
      />

      <AdminTextField label="عنوان" value={title} onChange={setTitle} placeholder="عنوان مقاله" />
      <AdminTextField
        label="خلاصه متن"
        value={excerpt}
        onChange={setExcerpt}
        placeholder="خلاصه‌ای از متن مقاله"
      />

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-900">عکس کاور</label>
        {coverFile ? (
          <div className="relative aspect-[16/10] max-h-48 overflow-hidden rounded-xl border">
            <Image
              src={URL.createObjectURL(coverFile)}
              alt="پیش‌نمایش کاور"
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ) : null}
        <DropZone
          accept="image/*"
          disabled={isPending}
          value={coverFile}
          onChange={setCoverFile}
          label="انتخاب تصویر کاور"
        />
      </div>

      <AdminContentTagPicker
        variant="card"
        value={tagIds}
        onChange={setTagIds}
        disabled={isPending}
      />

      <Button type="submit" className="w-full" disabled={isPending || title.trim().length < 3}>
        {isPending ? "در حال ایجاد..." : "ایجاد و رفتن به ویرایشگر"}
      </Button>
    </form>
  );
};

export const parseArticleRecordId = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return Math.trunc(value);
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed > 0) return Math.trunc(parsed);
  }
  return null;
};

export const needsArticleMultipartUpload = (body: Record<string, unknown>) =>
  body.coverFile instanceof File || body.clearCover === true;

export const buildArticleApiPayload = (body: Record<string, unknown>) => {
  const payload: Record<string, unknown> = {};

  Object.entries(body).forEach(([key, value]) => {
    if (key === "coverFile" || key === "clearCover") return;
    if (value === undefined) return;
    payload[key] = value;
  });

  return payload;
};

export const articlePayloadToFormData = (body: Record<string, unknown>) => {
  const formData = new FormData();
  const coverFile = body.coverFile;

  Object.entries(body).forEach(([key, value]) => {
    if (key === "coverFile") return;
    if (key === "tagIds" && Array.isArray(value)) {
      formData.append("tagIds", JSON.stringify(value));
      return;
    }
    if (key === "blogPriority") {
      formData.append(
        "blogPriority",
        value == null || value === "" ? "" : String(value),
      );
      return;
    }
    if (value == null || value === "") return;
    if (typeof value === "boolean") {
      formData.append(key, value ? "true" : "false");
      return;
    }
    formData.append(key, String(value));
  });

  if (coverFile instanceof File) {
    formData.append("cover", coverFile);
  }

  return formData;
};
