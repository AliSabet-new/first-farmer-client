"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  AdminSelectField,
  AdminTextareaField,
  AdminTextField,
  APPROVAL_OPTIONS,
  CONTENT_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { useAdminContentTags } from "@/features/admin/api/use-admin-content-tags.api";

type ContentTagOption = { id: number; name: string; slug: string };

type ArticleFormProps = {
  record?: Record<string, unknown>;
  isPending: boolean;
  mode: "create" | "edit";
  onSave: (body: Record<string, unknown>) => void;
};

const KIND_OPTIONS = [
  { value: "NEWS", label: "خبر" },
  { value: "ARTICLE", label: "مقاله" },
] as const;

export const ArticleForm = ({ record, isPending, mode, onSave }: ArticleFormProps) => {
  const [title, setTitle] = useState(String(record?.title ?? ""));
  const [excerpt, setExcerpt] = useState(String(record?.excerpt ?? ""));
  const [body, setBody] = useState(String(record?.body ?? ""));
  const [slug, setSlug] = useState(String(record?.slug ?? ""));
  const [kind, setKind] = useState(String(record?.kind ?? "ARTICLE"));
  const [status, setStatus] = useState(String(record?.status ?? "DRAFT"));
  const [approvalStatus, setApprovalStatus] = useState(String(record?.approvalStatus ?? "PENDING"));
  const [tagInput, setTagInput] = useState("");
  const [tagSlugs, setTagSlugs] = useState<string[]>(
    Array.isArray(record?.tags)
      ? (record.tags as ContentTagOption[]).map((tag) => tag.slug)
      : [],
  );
  const { data: availableTags = [], isLoading: tagsLoading } = useAdminContentTags();

  useEffect(() => {
    setTitle(String(record?.title ?? ""));
    setExcerpt(String(record?.excerpt ?? ""));
    setBody(String(record?.body ?? ""));
    setSlug(String(record?.slug ?? ""));
    setKind(String(record?.kind ?? "ARTICLE"));
    setStatus(String(record?.status ?? "DRAFT"));
    setApprovalStatus(String(record?.approvalStatus ?? "PENDING"));
    setTagSlugs(
      Array.isArray(record?.tags)
        ? (record.tags as ContentTagOption[]).map((tag) => tag.slug)
        : [],
    );
  }, [record]);

  const addTag = () => {
    const value = tagInput.trim();
    if (!value) return;
    if (!tagSlugs.includes(value)) {
      setTagSlugs((prev) => [...prev, value]);
    }
    setTagInput("");
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload: Record<string, unknown> = {
      title: title.trim(),
      excerpt: excerpt.trim() || null,
      body: body.trim(),
      kind,
      status,
      tagSlugs,
    };
    if (slug.trim()) payload.slug = slug.trim();
    if (mode === "edit") payload.approvalStatus = approvalStatus;
    onSave(payload);
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AdminTextField label="عنوان" value={title} onChange={setTitle} />
      <AdminSelectField label="نوع محتوا" value={kind} onChange={(value) => setKind(value ?? "ARTICLE")} options={[...KIND_OPTIONS]} />
      <AdminTextField label="اسلاگ (اختیاری)" value={slug} onChange={setSlug} dir="ltr" placeholder="my-article-slug" />
      <AdminTextareaField label="خلاصه" value={excerpt} onChange={setExcerpt} rows={3} />
      <AdminTextareaField label="متن مقاله" value={body} onChange={setBody} rows={10} />

      <div className="space-y-2">
        <label className="text-sm font-medium">برچسب‌ها</label>
        <div className="flex gap-2">
          <AdminTextField label="" value={tagInput} onChange={setTagInput} placeholder="نام یا اسلاگ برچسب" />
          <Button type="button" variant="outline" onClick={addTag}>
            افزودن
          </Button>
        </div>
        {availableTags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => {
              const selected = tagSlugs.includes(tag.slug);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() =>
                    setTagSlugs((prev) =>
                      selected ? prev.filter((item) => item !== tag.slug) : [...prev, tag.slug],
                    )
                  }
                  className={`rounded-full border px-3 py-1 text-xs ${selected ? "border-emerald-600 bg-emerald-50 text-emerald-700" : "border-gray-200"}`}
                >
                  {tag.name}
                </button>
              );
            })}
          </div>
        ) : null}
        {tagSlugs.length > 0 ? (
          <p className="text-xs text-muted-foreground">انتخاب‌شده: {tagSlugs.join("، ")}</p>
        ) : null}
      </div>

      <AdminSelectField label="وضعیت محتوا" value={status} onChange={(value) => setStatus(value ?? "DRAFT")} options={[...CONTENT_STATUS_OPTIONS]} />
      {mode === "edit" ? (
        <AdminSelectField label="وضعیت تأیید" value={approvalStatus} onChange={(value) => setApprovalStatus(value ?? "PENDING")} options={[...APPROVAL_OPTIONS]} />
      ) : null}
      <Button type="submit" className="w-full" disabled={isPending || !title.trim() || !body.trim()}>
        {isPending ? "در حال ذخیره..." : mode === "create" ? "ایجاد مقاله" : "ذخیره تغییرات"}
      </Button>
    </form>
  );
};
