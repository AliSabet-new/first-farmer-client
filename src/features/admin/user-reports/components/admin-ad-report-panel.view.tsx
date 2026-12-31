"use client";

import { useMemo, useState } from "react";
import { type ColumnDef, type SortingState } from "@tanstack/react-table";
import { Download, Megaphone } from "lucide-react";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  downloadAdminUserAdReport,
  useAdminUserAdReport,
} from "@/features/admin/user-reports/api/use-admin-user-report.api";

import type { AdminUserAdReportRow } from "@/features/admin/user-reports/api/admin-user-report.types";
import { PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";

const selectClassName =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]";

const approvalLabel = (status: AdminUserAdReportRow["approvalStatus"]) =>
  status === "APPROVED" ? "تأییدشده" : status === "PENDING" ? "در انتظار" : "ردشده";

type AdminAdReportPanelProps = {
  onReportTypeChange: (reportType: "products" | "ads") => void;
};

export const AdminAdReportPanel = ({ onReportTypeChange }: AdminAdReportPanelProps) => {
  const [pageIndex, setPageIndex] = useState(0);
  const [minAds, setMinAds] = useState(5);
  const [adStatus, setAdStatus] = useState<"all" | "active" | "expired">("all");
  const [userStatus, setUserStatus] = useState<"all" | "ACTIVE" | "INACTIVE">("all");
  const [approvalStatus, setApprovalStatus] = useState<"" | "APPROVED" | "PENDING" | "REJECTED">("");
  const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }]);

  const sort = sorting[0];
  const params = {
    page: pageIndex,
    limit: PAGE_SIZE,
    sortBy: (sort?.id as
      | "userId"
      | "phone"
      | "title"
      | "status"
      | "approvalStatus"
      | "createdAt"
      | "expiresAt"
      | "adCount") ?? "createdAt",
    sortOrder: sort?.desc ? ("desc" as const) : ("asc" as const),
    minAds,
    adStatus,
    userStatus,
    approvalStatus: approvalStatus || undefined,
  };
  const { data, isLoading, error } = useAdminUserAdReport(params);

  const columns = useMemo<ColumnDef<AdminUserAdReportRow>[]>(
    () => [
      {
        accessorKey: "userId",
        header: "شناسه کاربر",
        cell: ({ row }) => row.original.userId.toLocaleString("fa-IR"),
      },
      {
        accessorKey: "phone",
        header: "شماره موبایل",
        cell: ({ row }) => <span dir="ltr">{row.original.phone}</span>,
      },
      {
        accessorKey: "adCount",
        header: "تعداد کل آگهی‌ها",
        cell: ({ row }) => row.original.adCount.toLocaleString("fa-IR"),
      },
      {
        accessorKey: "title",
        header: "عنوان آگهی",
        cell: ({ row }) => row.original.title || "—",
      },
      {
        accessorKey: "status",
        header: "وضعیت آگهی",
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
        accessorKey: "createdAt",
        header: "تاریخ ثبت",
        cell: ({ row }) => toPersianDate(row.original.createdAt),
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
    <div className="space-y-6">
      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="ad-report-type">نوع گزارش</Label>
            <select
              id="ad-report-type"
              className={selectClassName}
              value="ads"
              onChange={(event) =>
                onReportTypeChange(event.target.value as "products" | "ads")
              }
            >
              <option value="products">محصولات</option>
              <option value="ads">آگهی‌ها</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="min-ads">حداقل تعداد آگهی</Label>
            <Input
              id="min-ads"
              type="number"
              min={1}
              value={minAds}
              onChange={(event) => {
                setMinAds(Math.max(1, Number(event.target.value) || 1));
                resetPage();
              }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ad-status">وضعیت آگهی</Label>
            <select
              id="ad-status"
              className={selectClassName}
              value={adStatus}
              onChange={(event) => {
                setAdStatus(event.target.value as typeof adStatus);
                resetPage();
              }}
            >
              <option value="all">همه</option>
              <option value="active">فعال</option>
              <option value="expired">منقضی‌شده</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ad-user-status">وضعیت حساب کاربر</Label>
            <select
              id="ad-user-status"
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
            <Label htmlFor="ad-approval-status">وضعیت تأیید آگهی</Label>
            <select
              id="ad-approval-status"
              className={selectClassName}
              value={approvalStatus}
              onChange={(event) => {
                setApprovalStatus(event.target.value as typeof approvalStatus);
                resetPage();
              }}
            >
              <option value="">همه</option>
              <option value="APPROVED">تأییدشده</option>
              <option value="PENDING">در انتظار تأیید</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="button" onClick={() => downloadAdminUserAdReport(params)}>
          <Download className="size-4" />
          دریافت خروجی اکسل
        </Button>
      </div>

      {error ? <p className="text-sm text-destructive">گزارش آگهی‌ها بارگذاری نشد.</p> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">کاربران واجد شرایط</p>
            <p className="mt-1 text-xl font-semibold">
              {(data?.summary.eligibleUsersTotal ?? 0).toLocaleString("fa-IR")}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">آگهی‌های استخراج‌شده</p>
            <p className="mt-1 text-xl font-semibold">
              {(data?.summary.adsTotal ?? 0).toLocaleString("fa-IR")}
            </p>
          </CardContent>
        </Card>
      </div>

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
            icon: Megaphone,
            title: "رکوردی یافت نشد",
            description: "فیلترهای گزارش را تغییر دهید.",
          },
        }}
      />
    </div>
  );
};
