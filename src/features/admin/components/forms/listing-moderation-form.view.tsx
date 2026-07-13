"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  AdminSelectField,
  AdminTextareaField,
  AdminTextField,
  APPROVAL_OPTIONS,
} from "@/features/admin/components/admin-form-fields.view";

type ListingModerationFormProps = {
  record: Record<string, unknown>;
  isPending: boolean;
  onSave: (body: Record<string, unknown>) => void;
};

export const ListingModerationForm = ({ record, isPending, onSave }: ListingModerationFormProps) => {
  const [title, setTitle] = useState(String(record.title ?? ""));
  const [description, setDescription] = useState(String(record.description ?? ""));
  const [approvalStatus, setApprovalStatus] = useState(String(record.approvalStatus ?? "PENDING"));
  const [approvalRejectReason, setApprovalRejectReason] = useState(
    String(record.approvalRejectReason ?? ""),
  );
  const [rejectReasonError, setRejectReasonError] = useState<string | null>(null);

  useEffect(() => {
    setTitle(String(record.title ?? ""));
    setDescription(String(record.description ?? ""));
    setApprovalStatus(String(record.approvalStatus ?? "PENDING"));
    setApprovalRejectReason(String(record.approvalRejectReason ?? ""));
    setRejectReasonError(null);
  }, [record]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setRejectReasonError(null);

    if (approvalStatus === "REJECTED" && approvalRejectReason.trim().length < 3) {
      setRejectReasonError("برای رد، وارد کردن دلیل (حداقل ۳ کاراکتر) الزامی است.");
      return;
    }

    onSave({
      title: title.trim() || undefined,
      description: description.trim() || null,
      approvalStatus,
      approvalRejectReason:
        approvalStatus === "REJECTED" ? approvalRejectReason.trim() : null,
    });
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <AdminTextField label="عنوان" value={title} onChange={setTitle} />
      <AdminTextareaField label="توضیحات" value={description} onChange={setDescription} rows={6} />
      <AdminSelectField
        label="وضعیت تأیید (ادمین)"
        value={approvalStatus}
        onChange={(value) => {
          setApprovalStatus(value ?? "PENDING");
          if (value !== "REJECTED") setRejectReasonError(null);
        }}
        options={[...APPROVAL_OPTIONS]}
      />
      {approvalStatus === "REJECTED" ? (
        <AdminTextareaField
          label="دلیل رد"
          value={approvalRejectReason}
          onChange={setApprovalRejectReason}
          rows={4}
          placeholder="دلیل رد را برای کاربر بنویسید..."
        />
      ) : null}
      {rejectReasonError ? <p className="text-xs text-destructive">{rejectReasonError}</p> : null}
      {record.status ? (
        <p className="text-xs text-muted-foreground">
          با تأیید ادمین، آگهی/محصول به‌صورت خودکار در لیست عمومی نمایش داده می‌شود.
          {String(record.status) === "ACTIVE" ? " (وضعیت فعلی: فعال)" : " (وضعیت فعلی: غیرفعال)"}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
      </Button>
    </form>
  );
};
