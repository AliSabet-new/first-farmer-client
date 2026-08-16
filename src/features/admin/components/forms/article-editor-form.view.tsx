"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { AdminContentTagPicker } from "@/features/admin/components/admin-content-tag-picker.view";
import {
  AdminSelectField,
  CONTENT_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";
import { ARTICLE_BLOG_PRIORITY_OPTIONS } from "@/features/articles/article-priority.constants";
import { cn } from "@/lib/utils";

const AdminRichTextEditor = dynamic(
  () =>
    import("@/features/admin/components/admin-ckeditor.view").then(
      (module) => module.AdminRichTextEditor,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[480px] items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 text-sm text-muted-foreground">
        در حال بارگذاری ویرایشگر…
      </div>
    ),
  },
);

type ContentTagOption = { id: number; name: string; slug: string };

type ArticleEditorFormProps = {
  record: Record<string, unknown>;
  isPending: boolean;
  onSave: (body: Record<string, unknown>) => void;
};

const readTagIds = (record: Record<string, unknown>) =>
  Array.isArray(record.tags)
    ? (record.tags as ContentTagOption[]).map((tag) => Number(tag.id)).filter((id) => id > 0)
    : [];

export const ArticleEditorForm = ({ record, isPending, onSave }: ArticleEditorFormProps) => {
  const hydratedRecordIdRef = useRef<number | null>(null);
  const [body, setBody] = useState(String(record.body ?? ""));
  const [status, setStatus] = useState(String(record.status ?? "DRAFT"));
  const [blogPriority, setBlogPriority] = useState(
    record.blogPriority != null && Number(record.blogPriority) >= 1 ? String(record.blogPriority) : "",
  );
  const [tagIds, setTagIds] = useState<number[]>(() => readTagIds(record));

  useEffect(() => {
    const recordId = Number(record.id);
    if (!Number.isFinite(recordId) || recordId <= 0) return;
    if (hydratedRecordIdRef.current === recordId) return;
    hydratedRecordIdRef.current = recordId;

    setBody(String(record.body ?? ""));
    setStatus(String(record.status ?? "DRAFT"));
    setBlogPriority(record.blogPriority != null && Number(record.blogPriority) >= 1 ? String(record.blogPriority) : "");
    setTagIds(readTagIds(record));
  }, [record]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedBody = body.trim();
    if (trimmedBody.length < 10) {
      toast.error("متن مقاله باید حداقل ۱۰ کاراکتر باشد.");
      return;
    }

    onSave({
      body: trimmedBody,
      status,
      tagIds,
      blogPriority: blogPriority && Number(blogPriority) >= 1 ? Number(blogPriority) : null,
    });
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="sticky top-0 z-20 -mx-1 rounded-2xl border border-border/70 bg-background/95 px-4 py-3 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="w-full sm:w-52">
            <AdminSelectField
              label="وضعیت انتشار"
              value={status}
              onChange={(value) => setStatus(value ?? "DRAFT")}
              options={[...CONTENT_STATUS_OPTIONS]}
              disabled={isPending}
            />
          </div>

          <div className="w-full sm:w-64">
            <AdminSelectField
              label="اولویت نمایش (خبر فوری / وبلاگ)"
              value={blogPriority}
              onChange={(value) => setBlogPriority(value ?? "")}
              options={[...ARTICLE_BLOG_PRIORITY_OPTIONS]}
              disabled={isPending}
            />
          </div>

          <Button type="submit" className="gap-2 shadow-sm" disabled={isPending || !body.trim()}>
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {isPending ? "در حال ذخیره..." : "ذخیره مقاله"}
          </Button>
        </div>
      </div>

      <AdminContentTagPicker
        variant="card"
        value={tagIds}
        onChange={setTagIds}
        disabled={isPending}
      />

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-3 px-1">
          <div>
            <h3 className="text-sm font-semibold text-foreground">متن مقاله</h3>
            <p className="text-xs text-muted-foreground">محتوای اصلی که در صفحه مقاله نمایش داده می‌شود</p>
          </div>
        </div>

        <div
          className={cn(
            "overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm",
            isPending && "pointer-events-none opacity-70",
          )}
        >
          <AdminRichTextEditor
            value={body}
            onChange={setBody}
            disabled={isPending}
            minHeightClassName="min-h-[480px]"
          />
        </div>
      </section>
    </form>
  );
};
