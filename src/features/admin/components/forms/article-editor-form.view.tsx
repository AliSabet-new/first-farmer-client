"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

import { Button } from "@/components/ui/button";
import {
  AdminSelectField,
  CONTENT_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";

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

type ArticleEditorFormProps = {
  record: Record<string, unknown>;
  isPending: boolean;
  onSave: (body: Record<string, unknown>) => void;
};

export const ArticleEditorForm = ({ record, isPending, onSave }: ArticleEditorFormProps) => {
  const [body, setBody] = useState(String(record.body ?? ""));
  const [status, setStatus] = useState(String(record.status ?? "DRAFT"));

  useEffect(() => {
    setBody(String(record.body ?? ""));
    setStatus(String(record.status ?? "DRAFT"));
  }, [record]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave({ body: body.trim(), status });
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-52">
          <AdminSelectField
            label="وضعیت"
            value={status}
            onChange={(value) => setStatus(value ?? "DRAFT")}
            options={[...CONTENT_STATUS_OPTIONS]}
            disabled={isPending}
          />
        </div>
        <Button type="submit" disabled={isPending || !body.trim()}>
          {isPending ? "در حال ذخیره..." : "ذخیره مقاله"}
        </Button>
      </div>

      <AdminRichTextEditor value={body} onChange={setBody} disabled={isPending} minHeightClassName="min-h-[480px]" />
    </form>
  );
};
