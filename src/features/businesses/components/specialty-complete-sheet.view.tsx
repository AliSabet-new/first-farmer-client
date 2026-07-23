"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { TagChipInput } from "@/components/tag-chip-input";
import { useUpdateBusiness } from "@/features/businesses/api/use-update-business.api";
import type { BusinessProfile } from "@/features/businesses/types";
import {
  SUPPLIER_OFFERED_SERVICE_OPTIONS,
  SUPPLIER_ROLE_LABELS,
  SUPPLIER_SPECIALTY_FIELDS,
  type SupplierRole,
} from "@/features/suppliers/apply/supplier-apply.constants";

type SpecialtyCompleteSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  business: BusinessProfile;
};

export const SpecialtyCompleteSheet = ({
  open,
  onOpenChange,
  business,
}: SpecialtyCompleteSheetProps) => {
  const { mutate: updateBusiness, isPending } = useUpdateBusiness(business.id);
  const roles = (business.supplierRoles ?? []).filter((role): role is SupplierRole =>
    role in SUPPLIER_ROLE_LABELS,
  );

  const fields = useMemo(() => {
    const map = new Map<string, { key: string; label: string; placeholder?: string; role: string }>();
    for (const role of roles) {
      for (const field of SUPPLIER_SPECIALTY_FIELDS[role] ?? []) {
        if (!map.has(field.key)) {
          map.set(field.key, { ...field, role: SUPPLIER_ROLE_LABELS[role] });
        }
      }
    }
    return [...map.values()];
  }, [roles]);

  const [values, setValues] = useState<Record<string, string>>({});
  const [services, setServices] = useState<string[]>([]);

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
  }, [open, business.specialtyProfile, business.offeredServices, fields]);

  const onSave = () => {
    updateBusiness(
      {
        specialtyProfile: values,
        offeredServices: services,
        markSpecialtyComplete: true,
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
        className="z-[310] mx-auto max-h-[90dvh] w-full max-w-md gap-0 overflow-y-auto rounded-t-3xl border-0 px-0 pb-6 pt-2"
      >
        <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
        <SheetHeader className="px-5 pb-0 pt-3 text-right">
          <SheetTitle className="text-base">تکمیل پروفایل تخصصی</SheetTitle>
        </SheetHeader>

        <div className="space-y-4 px-5 pt-4">
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2.5 text-[12px] leading-6 text-emerald-900">
            پروفایل شما {(business.profileCompletionPercent ?? 0).toLocaleString("fa-IR")}٪ تکمیل شده.
            با تکمیل اطلاعات تخصصی، برند حرفه‌ای‌تری در اول کشاورز خواهید داشت.
          </div>

          {roles.length > 0 ? (
            <p className="text-[12px] text-muted-foreground">
              نقش‌ها: {roles.map((role) => SUPPLIER_ROLE_LABELS[role]).join("، ")}
            </p>
          ) : (
            <p className="text-[12px] text-muted-foreground">
              برای کشاورز، اطلاعات پایه کافی است. می‌توانید خدمات قابل ارائه را اضافه کنید.
            </p>
          )}

          {fields.map((field) => (
            <div key={field.key}>
              <label className="text-[13px] font-medium">
                {field.label}
                <span className="ms-1 text-[11px] font-normal text-muted-foreground">({field.role})</span>
              </label>
              <Input
                className="mt-1"
                placeholder={field.placeholder}
                value={values[field.key] ?? ""}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, [field.key]: event.target.value }))
                }
              />
            </div>
          ))}

          <TagChipInput
            label="خدمات قابل ارائه"
            value={services}
            onChange={setServices}
            suggestions={[...SUPPLIER_OFFERED_SERVICE_OPTIONS]}
            placeholder="مثلاً ارسال سراسری"
          />

          <Button type="button" className="w-full" disabled={isPending} onClick={onSave}>
            {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            ذخیره پروفایل تخصصی
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
