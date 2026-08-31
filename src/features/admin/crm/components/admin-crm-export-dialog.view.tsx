"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { downloadAdminCrmExport } from "@/features/admin/crm/api/use-admin-crm.api";
import type { AdminCrmExportKind } from "@/features/admin/crm/api/admin-crm.types";

type AdminCrmExportDialogProps = {
  kind: AdminCrmExportKind;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
};

const nativeSelectClassName =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50";

const EXPORT_LABELS: Record<AdminCrmExportKind, string> = {
  users: "کاربران",
  ads: "آگهی‌ها",
  products: "محصولات",
};

export const AdminCrmExportDialog = ({
  kind,
  open,
  onOpenChange,
  title,
  description,
}: AdminCrmExportDialogProps) => {
  const [singleDay, setSingleDay] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [limit, setLimit] = useState("");
  const [sortBy, setSortBy] = useState<"id" | "createdAt" | "firstName" | "phone">("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setIsExporting(true);
    setError(null);
    try {
      await downloadAdminCrmExport(kind, {
        startDate: singleDay || startDate || undefined,
        endDate: singleDay || endDate || undefined,
        limit: limit ? Number(limit) : undefined,
        sortBy,
        sortOrder,
      });
      onOpenChange(false);
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : "خطا در خروجی گرفتن فایل");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" dir="rtl">
        <DialogHeader className="text-right">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`crm-export-day-${kind}`}>روز مشخص (اختیاری)</Label>
            <Input
              id={`crm-export-day-${kind}`}
              type="date"
              value={singleDay}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(event) => {
                setSingleDay(event.target.value);
                if (event.target.value) {
                  setStartDate("");
                  setEndDate("");
                }
              }}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`crm-export-start-${kind}`}>از تاریخ</Label>
              <Input
                id={`crm-export-start-${kind}`}
                type="date"
                value={startDate}
                disabled={Boolean(singleDay)}
                max={endDate || new Date().toISOString().slice(0, 10)}
                onChange={(event) => {
                  setStartDate(event.target.value);
                  if (event.target.value) setSingleDay("");
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`crm-export-end-${kind}`}>تا تاریخ</Label>
              <Input
                id={`crm-export-end-${kind}`}
                type="date"
                value={endDate}
                disabled={Boolean(singleDay)}
                min={startDate || undefined}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(event) => {
                  setEndDate(event.target.value);
                  if (event.target.value) setSingleDay("");
                }}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor={`crm-export-limit-${kind}`}>محدودیت تعداد</Label>
              <Input
                id={`crm-export-limit-${kind}`}
                type="number"
                min={1}
                placeholder="همه"
                value={limit}
                onChange={(event) => setLimit(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`crm-export-sort-by-${kind}`}>مرتب‌سازی</Label>
              <select
                id={`crm-export-sort-by-${kind}`}
                value={sortBy}
                className={nativeSelectClassName}
                onChange={(event) => setSortBy(event.target.value as typeof sortBy)}
              >
                <option value="id">شناسه</option>
                <option value="createdAt">تاریخ ثبت‌نام</option>
                <option value="firstName">نام</option>
                <option value="phone">موبایل</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`crm-export-sort-order-${kind}`}>ترتیب</Label>
              <select
                id={`crm-export-sort-order-${kind}`}
                value={sortOrder}
                className={nativeSelectClassName}
                onChange={(event) => setSortOrder(event.target.value as typeof sortOrder)}
              >
                <option value="desc">نزولی</option>
                <option value="asc">صعودی</option>
              </select>
            </div>
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>

        <DialogFooter className="gap-2 sm:justify-start">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isExporting}>
            انصراف
          </Button>
          <Button type="button" onClick={handleExport} disabled={isExporting}>
            {isExporting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                در حال خروجی...
              </>
            ) : (
              <>
                <Download className="size-4" />
                خروجی {EXPORT_LABELS[kind]}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
