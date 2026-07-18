"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { AdminRichTextEditor } from "@/features/admin/components/admin-rich-text-editor.view";
import {
  AdminSelectField,
  CONTENT_STATUS_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";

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
