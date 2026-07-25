"use client";

import { useEffect, useMemo, useState } from "react";
import { FileUp, Loader2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { TagChipInput } from "@/components/tag-chip-input";
import type { BusinessProfile } from "@/features/businesses/types";
import {
  useCreateSpecialtyVerification,
  useSupplierTrustSummary,
} from "@/features/trust/api/use-supplier-trust.api";
import {
  SUPPLIER_OFFERED_SERVICE_OPTIONS,
  SUPPLIER_ROLE_LABELS,
  SUPPLIER_SPECIALTY_FIELDS,
  type SupplierRole,
} from "@/features/suppliers/apply/supplier-apply.constants";
import { SUPPLIER_TRUST_STATUS_LABELS } from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";

type SpecialtyCompleteSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  business: BusinessProfile;
};

/** Simple specialty form — roadmap fields, profile-like UI. */
export const SpecialtyCompleteSheet = ({
  open,
  onOpenChange,
  business,
}: SpecialtyCompleteSheetProps) => {
  const { data: trust } = useSupplierTrustSummary(business.id, open);
  const { mutate: submit, isPending } = useCreateSpecialtyVerification(business.id);

  const roles = (business.supplierRoles ?? []).filter((role): role is SupplierRole =>
    role in SUPPLIER_ROLE_LABELS,
  );
  const isFarmerOnly = roles.length > 0 && roles.every((role) => role === "FARMER");

  const fields = useMemo(() => {
    const map = new Map<string, { key: string; label: string; placeholder?: string }>();
    for (const role of roles) {
      for (const field of SUPPLIER_SPECIALTY_FIELDS[role] ?? []) {
        if (!map.has(field.key)) map.set(field.key, field);
      }
    }
    return [...map.values()];
  }, [roles]);

  const [values, setValues] = useState<Record<string, string>>({});
  const [services, setServices] = useState<string[]>([]);
  const [social, setSocial] = useState({
    instagram: "",
    telegram: "",
    whatsapp: "",
    website: "",
  });
  const [documents, setDocuments] = useState<File[]>([]);

  const specialty = trust?.specialty;
  const locked = specialty?.status === "PENDING" || (trust?.trustLevel ?? 1) >= 2;

  useEffect(() => {
    if (!open) return;
    const existing =
      business.specialtyProfile && typeof business.specialtyProfile === "object"
        ? (business.specialtyProfile as Record<string, unknown>)
        : {};
    const next: Record<string, string> = {};
    for (const field of fields) {
      const value = existing[field.key];
      next[field.key] = typeof value === "string" ? value : "";
    }
    setValues(next);
    setServices(business.offeredServices ?? []);
    const socialExisting = (existing.social as Record<string, string> | undefined) ?? {};
    setSocial({
      instagram: socialExisting.instagram ?? business.instagramUrl ?? "",
      telegram: socialExisting.telegram ?? business.telegramUrl ?? "",
      whatsapp: socialExisting.whatsapp ?? business.whatsappPhone ?? "",
      website: socialExisting.website ?? business.websiteUrl ?? "",
    });
    setDocuments([]);
  }, [open, business, fields]);

  const onSave = () => {
    submit(
      {
        specialtyProfile: values,
        offeredServices: services,
        social: {
          instagram: social.instagram.trim() || undefined,
          telegram: social.telegram.trim() || undefined,
          whatsapp: social.whatsapp.trim() || undefined,
          website: social.website.trim() || undefined,
        },
        documents,
      },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        hideCloseButton
        overlayClassName="z-[300]"
        className="z-[310] mx-auto flex max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 px-0 pb-6 pt-2"
      >
        <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
        <SheetHeader className="px-5 pb-0 pt-3 text-right">
          <SheetTitle className="text-base">تکمیل اطلاعات کسب‌وکار</SheetTitle>
          <p className="text-[12px] leading-6 text-muted-foreground">
            برای دریافت نشان سبز تأمین‌کننده تأییدشده
          </p>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pt-4">
          {specialty?.status ? (
            <p
              className={cn(
                "text-[12px] leading-6",
                specialty.status === "PENDING" && "text-amber-800",
                (specialty.status === "REJECTED" || specialty.status === "CHANGES_REQUESTED") &&
                  "text-orange-800",
              )}
            >
              {SUPPLIER_TRUST_STATUS_LABELS[specialty.status]}
              {specialty.rejectReason ? ` — ${specialty.rejectReason}` : ""}
            </p>
          ) : null}

          {roles.length > 0 ? (
            <p className="text-[12px] text-muted-foreground">
              {roles.map((role) => SUPPLIER_ROLE_LABELS[role]).join("، ")}
            </p>
          ) : null}

          {isFarmerOnly || fields.length === 0 ? (
            <p className="text-[12px] leading-6 text-muted-foreground">
              برای کشاورز اطلاعات پایه کافی است. خدمات و مدارک اختیاری‌اند.
            </p>
          ) : (
            fields.map((field) => (
              <div key={field.key}>
                <label className="text-[13px] font-medium">{field.label}</label>
                <Input
                  className="mt-1"
                  placeholder={field.placeholder}
                  value={values[field.key] ?? ""}
                  disabled={locked}
                  onChange={(event) =>
                    setValues((prev) => ({ ...prev, [field.key]: event.target.value }))
                  }
                />
              </div>
            ))
          )}

          <TagChipInput
            label="خدمات قابل ارائه"
            value={services}
            onChange={setServices}
            suggestions={[...SUPPLIER_OFFERED_SERVICE_OPTIONS]}
            placeholder="مثلاً ارسال سراسری"
            disabled={locked}
          />

          {(
            [
              ["instagram", "اینستاگرام"],
              ["telegram", "تلگرام"],
              ["whatsapp", "واتساپ"],
              ["website", "وب‌سایت"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="text-[13px] font-medium">{label}</label>
              <Input
                className="mt-1"
                dir="ltr"
                disabled={locked}
                value={social[key]}
                onChange={(event) =>
                  setSocial((prev) => ({ ...prev, [key]: event.target.value }))
                }
              />
            </div>
          ))}

          <div className="space-y-2">
            <label className="text-[13px] font-medium">مدارک و تصاویر</label>
            <p className="text-[11px] text-muted-foreground">
              اختیاری — جواز، مجوز، انبار، تجهیزات (تصویر یا PDF)
            </p>
            {!locked ? (
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border py-4 text-[13px] font-medium text-muted-foreground">
                <FileUp className="size-4" />
                افزودن فایل
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                  multiple
                  className="hidden"
                  onChange={(event) => {
                    const files = Array.from(event.target.files ?? []);
                    setDocuments((prev) => [...prev, ...files].slice(0, 10));
                    event.target.value = "";
                  }}
                />
              </label>
            ) : null}
            {documents.length > 0 ? (
              <ul className="space-y-1">
                {documents.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between gap-2 py-1.5 text-[12px]"
                  >
                    <span className="truncate">{file.name}</span>
                    {!locked ? (
                      <button
                        type="button"
                        onClick={() =>
                          setDocuments((prev) => prev.filter((_, i) => i !== index))
                        }
                        className="text-muted-foreground"
                        aria-label="حذف"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {!locked ? (
            <Button type="button" className="w-full rounded-xl" disabled={isPending} onClick={onSave}>
              {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              ارسال برای بررسی
            </Button>
          ) : (trust?.trustLevel ?? 1) >= 2 ? (
            <p className="text-center text-[13px] font-semibold text-emerald-700">
              نشان تأیید سبز فعال است
            </p>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
};
