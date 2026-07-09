"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { AdminSelectField, REPORT_STATUS_OPTIONS } from "@/features/admin/components/admin-form-fields.view";

type ReportFormProps = {
  record: Record<string, unknown>;
  isPending: boolean;
  onSave: (body: Record<string, unknown>) => void;
};

export const ReportForm = ({ record, isPending, onSave }: ReportFormProps) => {
  const [status, setStatus] = useState(String(record.status ?? "OPEN"));

  useEffect(() => {
    setStatus(String(record.status ?? "OPEN"));
  }, [record]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave({ status });
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AdminSelectField label="وضعیت گزارش" value={status} onChange={(value) => setStatus(value ?? "OPEN")} options={[...REPORT_STATUS_OPTIONS]} />
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "در حال ذخیره..." : "به‌روزرسانی وضعیت"}
      </Button>
    </form>
  );
};
