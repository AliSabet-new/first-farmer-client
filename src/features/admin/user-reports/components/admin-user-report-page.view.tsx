"use client";

import { useMemo, useState } from "react";
import { type ColumnDef, type SortingState } from "@tanstack/react-table";
import { Download, Package } from "lucide-react";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminAdReportPanel } from "@/features/admin/user-reports/components/admin-ad-report-panel.view";
import {
  downloadAdminUserProductReport,
  useAdminUserProductReport,
} from "@/features/admin/user-reports/api/use-admin-user-report.api";

import type { AdminUserProductReportRow } from "@/features/admin/user-reports/api/admin-user-report.types";
import { PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";

const selectClassName =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]";

const approvalLabel = (status: AdminUserProductReportRow["approvalStatus"]) =>
  status === "APPROVED" ? "تأییدشده" : status === "PENDING" ? "در انتظار" : "ردشده";

type AdminUserReportPageProps = {
  embedded?: boolean;
};

export const AdminUserReportPage = ({ embedded = false }: AdminUserReportPageProps) => {
  const [activeTab, setActiveTab] = useState<"products" | "ads">("products");
  const [pageIndex, setPageIndex] = useState(0);
  const [minProducts, setMinProducts] = useState(5);
  const [productStatus, setProductStatus] = useState<"all" | "active" | "expired">("all");
  const [userStatus, setUserStatus] = useState<"all" | "ACTIVE" | "INACTIVE">("all");
  const [approvalStatus, setApprovalStatus] = useState<"" | "APPROVED" | "PENDING" | "REJECTED">("");
  const [sorting, setSorting] = useState<SortingState>([{ id: "phone", desc: false }]);

  const sort = sorting[0];
  const params = {
    page: pageIndex,
    limit: PAGE_SIZE,
    sortBy: (sort?.id as "phone" | "title" | "status" | "approvalStatus" | "expiresAt" | "productCount") ?? "phone",
    sortOrder: sort?.desc ? ("desc" as const) : ("asc" as const),
    minProducts,
    productStatus,
    userStatus,
    approvalStatus: approvalStatus || undefined,
  };
  const { data, isLoading, error } = useAdminUserProductReport(params);

  const columns = useMemo<ColumnDef<AdminUserProductReportRow>[]>(
    () => [
      {
        accessorKey: "phone",
        header: "شماره موبایل",
        cell: ({ row }) => <span dir="ltr">{row.original.phone}</span>,
      },
      {
        accessorKey: "productCount",
        header: "تعداد کل محصولات",
        cell: ({ row }) => row.original.productCount.toLocaleString("fa-IR"),
      },
      {
        accessorKey: "title",
        header: "عنوان محصول",
        cell: ({ row }) => row.original.title || "—",
      },
      {
        accessorKey: "status",
        header: "وضعیت محصول",
        cell: ({ row }) =>
          row.original.availabilityStatus === "active" ? (
            <span className="text-emerald-700">فعال</span>
          ) : (
            <span className="text-amber-700">منقضی‌شده</span>
          ),
      },
      {
        accessorKey: "approvalStatus",
        header: "وضعیت تأیید",
        cell: ({ row }) => approvalLabel(row.original.approvalStatus),
      },
      {
        accessorKey: "expiresAt",
        header: "تاریخ انقضا",
        cell: ({ row }) => toPersianDate(row.original.visibilityExpiresAt),
      },
    ],
    [],
  );

  const resetPage = () => setPageIndex(0);

  return (
    <section className="space-y-6" dir="rtl">
      {!embedded ? (
        <AdminPageHeader
          title="تأمین‌کننده بالقوه"
          description="تحلیل کاربران بر اساس تعداد و وضعیت محصولات و آگهی‌های ثبت‌شده"
        />
      ) : null}

      <div className="border-b pb-3 text-sm font-medium text-primary">
        تأمین‌کننده بالقوه
      </div>

      {activeTab === "ads" ? <AdminAdReportPanel onReportTypeChange={setActiveTab} /> : (
        <>
      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="report-type">نوع گزارش</Label>
            <select
              id="report-type"
              className={selectClassName}
              value={activeTab}
              onChange={(event) => setActiveTab(event.target.value as typeof activeTab)}
            >
              <option value="products">محصولات</option>
              <option value="ads">آگهی‌ها</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="min-products">حداقل تعداد محصولات</Label>
            <Input
              id="min-products"
              type="number"
              min={1}
              value={minProducts}
              onChange={(event) => {
                setMinProducts(Math.max(1, Number(event.target.value) || 1));
                resetPage();
              }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="product-status">وضعیت محصول</Label>
            <select
              id="product-status"
              className={selectClassName}
              value={productStatus}
              onChange={(event) => {
                setProductStatus(event.target.value as typeof productStatus);
                resetPage();
              }}
            >
              <option value="all">همه</option>
              <option value="active">فعال</option>
              <option value="expired">منقضی‌شده</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="user-status">وضعیت حساب کاربر</Label>
            <select
              id="user-status"
              className={selectClassName}
              value={userStatus}
              onChange={(event) => {
                setUserStatus(event.target.value as typeof userStatus);
                resetPage();
              }}
            >
              <option value="all">همه</option>
              <option value="ACTIVE">فعال</option>
              <option value="INACTIVE">غیرفعال</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="approval-status">وضعیت تأیید محصول</Label>
            <select
              id="approval-status"
              className={selectClassName}
              value={approvalStatus}
              onChange={(event) => {
                setApprovalStatus(event.target.value as typeof approvalStatus);
                resetPage();
              }}
            >
              <option value="">همه</option>
              <option value="APPROVED">تأییدشده</option>
              <option value="PENDING">در انتظار</option>
              <option value="REJECTED">ردشده</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="button" onClick={() => downloadAdminUserProductReport(params)}>
          <Download className="size-4" />
          دریافت خروجی اکسل
        </Button>
      </div>

      {error ? <p className="text-sm text-destructive">گزارش بارگذاری نشد.</p> : null}

      <DataTable
        data={data?.data ?? []}
        isLoading={isLoading}
        sorting={sorting}
        onSortingChange={(next) => {
          setSorting(next);
          resetPage();
        }}
        config={{
          columns,
          manualSorting: true,
          pagination: {
            mode: "server",
            pageIndex,
            pageSize: PAGE_SIZE,
            pageCount: data?.pagination.totalPages ?? 0,
            totalItems: data?.pagination.total,
            hasNextPage: data?.pagination.hasNextPage,
            hasPreviousPage: data?.pagination.hasPreviousPage,
            onPageChange: setPageIndex,
          },
          emptyState: {
            icon: Package,
            title: "رکوردی یافت نشد",
            description: "فیلترهای گزارش را تغییر دهید.",
          },
        }}
      />
        </>
      )}
    </section>
  );
};
