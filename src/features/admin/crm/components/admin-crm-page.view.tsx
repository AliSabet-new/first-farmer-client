"use client";

import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { BarChart3, Download, FileText, Megaphone, Package, Users } from "lucide-react";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminCrmExportDialog } from "@/features/admin/crm/components/admin-crm-export-dialog.view";
import { AdminCrmUserDetailSheet } from "@/features/admin/crm/components/admin-crm-user-detail-sheet.view";
import { useAdminCrm } from "@/features/admin/crm/api/use-admin-crm.api";
import type { AdminCrmExportKind, AdminCrmUserRow } from "@/features/admin/crm/api/admin-crm.types";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";
import { useDebounce } from "@/hooks/use-debounce";
import { profileDisplayName } from "@/features/profile/profile.utils";

const nativeSelectClassName =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50";

type ExportDialogState = {
  kind: AdminCrmExportKind;
  title: string;
  description: string;
} | null;

export const AdminCrmPage = () => {
  const [pageIndex, setPageIndex] = useState(0);
  const [phone, setPhone] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [sortBy, setSortBy] = useState<"id" | "createdAt" | "firstName" | "phone">("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [exportDialog, setExportDialog] = useState<ExportDialogState>(null);

  const debouncedPhone = useDebounce(phone, ADMIN_SEARCH_DEBOUNCE_MS);

  const { data, isLoading, error } = useAdminCrm({
    page: pageIndex,
    limit: PAGE_SIZE,
    phone: debouncedPhone || undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    sortBy,
    sortOrder,
  });

  const rows = data?.data ?? [];
  const pagination = data?.pagination;
  const summary = data?.summary;

  const columns = useMemo<ColumnDef<AdminCrmUserRow>[]>(
    () => [
      {
        id: "name",
        header: "نام",
        cell: ({ row }) => profileDisplayName(row.original),
      },
      {
        accessorKey: "phone",
        header: "موبایل",
        cell: ({ row }) => <span dir="ltr">{row.original.phone}</span>,
      },
      {
        accessorKey: "ownerProductsCount",
        header: "محصولات",
        cell: ({ row }) => (
          <span className="font-semibold text-blue-600">
            {row.original.ownerProductsCount.toLocaleString("fa-IR")}
          </span>
        ),
      },
      {
        accessorKey: "classifiedAdsCount",
        header: "آگهی‌ها",
        cell: ({ row }) => (
          <span className="font-semibold text-emerald-600">
            {row.original.classifiedAdsCount.toLocaleString("fa-IR")}
          </span>
        ),
      },
      {
        accessorKey: "email",
        header: "ایمیل",
        cell: ({ row }) => row.original.email || "—",
      },
      {
        accessorKey: "lastEntryChannel",
        header: "ورود",
        cell: ({ row }) =>
          row.original.lastEntryChannel === "app"
            ? "اپلیکیشن"
            : row.original.lastEntryChannel === "web"
              ? "وب"
              : "—",
      },
      {
        accessorKey: "createdAt",
        header: "تاریخ ثبت‌نام",
        cell: ({ row }) => toPersianDate(row.original.createdAt),
      },
    ],
    [],
  );

  const openExport = (kind: AdminCrmExportKind, title: string, description: string) => {
    setExportDialog({ kind, title, description });
  };

  return (
    <section className="space-y-6" dir="rtl">
      <AdminPageHeader
        title="گزارش کاربران و ثبت‌ها"
        description="مشاهده کاربران جدید به‌همراه تعداد محصولات و آگهی‌های ثبت‌شده، با فیلتر تاریخ و خروجی شماره تماس"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
              <Users className="size-4" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">کاربران در بازه</p>
              <p className="text-xl font-semibold tabular-nums">
                {summary ? summary.usersTotal.toLocaleString("fa-IR") : "—"}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <FileText className="size-4" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">آگهی‌های ثبت‌شده</p>
              <p className="text-xl font-semibold tabular-nums">
                {summary ? summary.classifiedAdsTotal.toLocaleString("fa-IR") : "—"}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-700">
              <Package className="size-4" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">محصولات ثبت‌شده</p>
              <p className="text-xl font-semibold tabular-nums">
                {summary ? summary.ownerProductsTotal.toLocaleString("fa-IR") : "—"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-blue-200/70 bg-blue-50/40">
        <CardContent className="space-y-3 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-blue-900">
            <BarChart3 className="size-4" />
            خروجی گرفتن شماره تماس
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="bg-white"
              onClick={() =>
                openExport("users", "خروجی شماره تماس کاربران", "دریافت فایل اکسل شماره تماس کاربران در بازه انتخابی")
              }
            >
              <Download className="size-4" />
              <Users className="size-4" />
              کاربران
            </Button>
            <Button
              type="button"
              variant="outline"
              className="bg-white"
              onClick={() =>
                openExport("ads", "خروجی شماره تماس آگهی‌ها", "دریافت شماره تماس مالکان آگهی‌های ثبت‌شده در بازه")
              }
            >
              <Download className="size-4" />
              <Megaphone className="size-4" />
              آگهی‌ها
            </Button>
            <Button
              type="button"
              variant="outline"
              className="bg-white"
              onClick={() =>
                openExport(
                  "products",
                  "خروجی شماره تماس محصولات",
                  "دریافت شماره تماس مالکان محصولات ثبت‌شده در بازه",
                )
              }
            >
              <Download className="size-4" />
              <Package className="size-4" />
              محصولات
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 rounded-xl border bg-card p-4 lg:grid-cols-4">
        <div className="space-y-2 lg:col-span-2">
          <Label htmlFor="crm-phone">جستجوی موبایل</Label>
          <Input
            id="crm-phone"
            value={phone}
            placeholder="09..."
            onChange={(event) => {
              setPhone(event.target.value);
              setPageIndex(0);
            }}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="crm-start-date">از تاریخ ثبت‌نام</Label>
          <Input
            id="crm-start-date"
            type="date"
            value={startDate}
            max={endDate || undefined}
            onChange={(event) => {
              setStartDate(event.target.value);
              setPageIndex(0);
            }}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="crm-end-date">تا تاریخ ثبت‌نام</Label>
          <Input
            id="crm-end-date"
            type="date"
            value={endDate}
            min={startDate || undefined}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(event) => {
              setEndDate(event.target.value);
              setPageIndex(0);
            }}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="crm-sort-by">مرتب‌سازی</Label>
          <select
            id="crm-sort-by"
            value={sortBy}
            className={nativeSelectClassName}
            onChange={(event) => {
              setSortBy(event.target.value as typeof sortBy);
              setPageIndex(0);
            }}
          >
            <option value="id">شناسه</option>
            <option value="createdAt">تاریخ ثبت‌نام</option>
            <option value="firstName">نام</option>
            <option value="phone">موبایل</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="crm-sort-order">ترتیب</Label>
          <select
            id="crm-sort-order"
            value={sortOrder}
            className={nativeSelectClassName}
            onChange={(event) => {
              setSortOrder(event.target.value as typeof sortOrder);
              setPageIndex(0);
            }}
          >
            <option value="desc">نزولی</option>
            <option value="asc">صعودی</option>
          </select>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          خطا در بارگذاری گزارش: {error.message}
        </div>
      ) : null}

      <DataTable
        data={rows}
        isLoading={isLoading}
        config={{
          columns,
          pagination: {
            mode: "server",
            pageSize: PAGE_SIZE,
            pageIndex,
            pageCount: pagination?.totalPages ?? 0,
            totalItems: pagination?.total ?? 0,
            hasNextPage: pagination?.hasNextPage ?? false,
            hasPreviousPage: pagination?.hasPreviousPage ?? false,
            onPageChange: setPageIndex,
          },
          onRowClick: (row) => setSelectedUserId(row.id),
        }}
      />

      <AdminCrmUserDetailSheet userId={selectedUserId} onClose={() => setSelectedUserId(null)} />

      {exportDialog ? (
        <AdminCrmExportDialog
          kind={exportDialog.kind}
          open
          title={exportDialog.title}
          description={exportDialog.description}
          onOpenChange={(open) => !open && setExportDialog(null)}
        />
      ) : null}
    </section>
  );
};
