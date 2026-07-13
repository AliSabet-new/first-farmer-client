"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { AdminSelectField, APPROVAL_OPTIONS } from "@/features/admin/components/admin-form-fields.view";

type ReviewFormProps = {
  record: Record<string, unknown>;
  isPending: boolean;
  onSave: (body: Record<string, unknown>) => void;
};

export const ReviewForm = ({ record, isPending, onSave }: ReviewFormProps) => {
  const [approvalStatus, setApprovalStatus] = useState(String(record.approvalStatus ?? "PENDING"));

  useEffect(() => {
    setApprovalStatus(String(record.approvalStatus ?? "PENDING"));
  }, [record]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave({ approvalStatus });
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AdminSelectField
        label="وضعیت تأیید"
        value={approvalStatus}
        onChange={(value) => setApprovalStatus(value ?? "PENDING")}
        options={[...APPROVAL_OPTIONS]}
      />
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => onSave({ approvalStatus: "REJECTED" })}
        >
          رد کردن
        </Button>
        <Button
          type="button"
          disabled={isPending}
          onClick={() => onSave({ approvalStatus: "APPROVED" })}
        >
          تأیید
        </Button>
      </div>
      <Button type="submit" variant="secondary" className="w-full" disabled={isPending}>
        {isPending ? "در حال ذخیره..." : "ذخیره وضعیت"}
      </Button>
    </form>
  );
};
