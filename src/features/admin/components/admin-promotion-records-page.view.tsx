"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { History, Megaphone } from "lucide-react";

import { DataTable } from "@/components/table";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  useAdminPromotionRecord,
  useAdminPromotionRecords,
  type AdminPromotionRecord,
} from "@/features/admin/api/use-admin-promotion-records.api";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";
import { formatCurrency } from "@/lib/format-currency";
import { useDebounce } from "@/hooks/use-debounce";

const SOURCE_LABELS: Record<AdminPromotionRecord["source"], string> = {
  PURCHASE: "خرید کاربر",
  ADMIN_GRANT: "اعمال ادمین",
  ADMIN_CLEAR: "حذف ادمین",
};

const TYPE_LABELS: Record<NonNullable<AdminPromotionRecord["promotionType"]>, string> = {
  UPGRADE: "ارتقاء",
  QUICK_SALE: "فروش فوری",
  SPECIAL_SALE: "فروش ویژه",
};

const ENTITY_LABELS: Record<AdminPromotionRecord["entityType"], string> = {
  CLASSIFIED: "آگهی",
  OWNER_PRODUCT: "محصول",
};

const personName = (row: {
  userFirstName?: string | null;
  userLastName?: string | null;
  userPhone?: string | null;
}) => {
  const name = [row.userFirstName, row.userLastName].filter(Boolean).join(" ").trim();
  return name || row.userPhone || "—";
};

const actorName = (row: AdminPromotionRecord) => {
  const name = [row.actorFirstName, row.actorLastName].filter(Boolean).join(" ").trim();
  return name || row.actorPhone || "—";
};

const listingHref = (row: AdminPromotionRecord) =>
  row.entityType === "CLASSIFIED"
    ? `/admin/classified-listings?detail=${row.listingId}`
    : `/admin/owner-products?detail=${row.listingId}`;

const sourceOptions = [
  { value: "", label: "همه منابع" },
  ...Object.entries(SOURCE_LABELS).map(([value, label]) => ({ value, label })),
];

const typeOptions = [
  { value: "", label: "همه انواع" },
  ...Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label })),
];

const entityOptions = [
  { value: "", label: "همه موجودیت‌ها" },
  ...Object.entries(ENTITY_LABELS).map(([value, label]) => ({ value, label })),
];

export const AdminPromotionRecordsPage = () => {
  const { openEdit, recordId } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("");
  const [promotionType, setPromotionType] = useState("");
  const [entityType, setEntityType] = useState("");
  const debounced = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);

  const { data, isLoading } = useAdminPromotionRecords({
    page: pageIndex,
    limit: PAGE_SIZE,
    search: debounced || undefined,
    source: source || undefined,
    promotionType: promotionType || undefined,
    entityType: entityType || undefined,
  });
  const detail = useAdminPromotionRecord(recordId);
  const rows = data?.data ?? [];
  const pagination = data?.pagination;

  const columns = useMemo<ColumnDef<AdminPromotionRecord>[]>(
    () => [
      { id: "user", header: "کاربر", cell: ({ row }) => personName(row.original) },
      {
        id: "entity",
        header: "مورد",
        cell: ({ row }) =>
          `${ENTITY_LABELS[row.original.entityType]} #${row.original.listingId.toLocaleString("fa-IR")}`,
      },
      {
        id: "type",
        header: "نوع",
        cell: ({ row }) =>
          row.original.promotionType ? TYPE_LABELS[row.original.promotionType] : "حذف ارتقاء",
      },
      {
        id: "source",
        header: "منبع",
        cell: ({ row }) => SOURCE_LABELS[row.original.source],
      },
      {
        id: "amount",
        header: "مبلغ",
        cell: ({ row }) =>
          row.original.amount != null ? `${formatCurrency(row.original.amount)} تومان` : "—",
      },
      {
        id: "days",
        header: "مدت",
        cell: ({ row }) =>
          row.original.specialSaleDays != null
            ? `${row.original.specialSaleDays.toLocaleString("fa-IR")} روز`
            : "—",
      },
      {
        id: "until",
        header: "تا تاریخ",
        cell: ({ row }) => toPersianDate(row.original.promotionUntil),
      },
      {
        id: "date",
        header: "ثبت",
        cell: ({ row }) => toPersianDate(row.original.createdAt),
      },
    ],
    [],
  );

  const record = detail.data;

  return (
    <section className="space-y-4">
      <AdminPageHeader
        title="سوابق ارتقاء و تبلیغ"
        description="خرید کاربران و اعمال/حذف ادمین برای آگهی و محصول"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <AdminSelectField
          label="منبع"
          value={source || null}
          onChange={(value) => {
            setSource(value ?? "");
            setPageIndex(0);
          }}
          options={sourceOptions}
        />
        <AdminSelectField
          label="نوع ارتقاء"
          value={promotionType || null}
          onChange={(value) => {
            setPromotionType(value ?? "");
            setPageIndex(0);
          }}
          options={typeOptions}
        />
        <AdminSelectField
          label="موجودیت"
          value={entityType || null}
          onChange={(value) => {
            setEntityType(value ?? "");
            setPageIndex(0);
          }}
          options={entityOptions}
        />
      </div>

      <DataTable
        data={rows}
        isLoading={isLoading}
        config={{
          columns,
          search: {
            placeholder: "موبایل، نام کاربر، برچسب…",
            mode: "server",
            value: search,
            onChange: (value) => {
              setSearch(value);
              setPageIndex(0);
            },
          },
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
          onRowClick: (row) => openEdit(row.id),
          emptyState: {
            icon: History,
            title: "سابقه‌ای ثبت نشده",
            description: "پس از خرید یا اعمال ارتقاء، اینجا دیده می‌شود.",
          },
        }}
      />

      <AdminDetailSheet title="جزئیات سابقه ارتقاء" isLoading={detail.isLoading}>
        {record ? (
          <div className="space-y-2 text-sm leading-7">
            <p>
              کاربر: {personName(record)} — <span dir="ltr">{record.userPhone}</span>
            </p>
            <p>
              {ENTITY_LABELS[record.entityType]} #{record.listingId.toLocaleString("fa-IR")}
            </p>
            <p>نوع: {record.promotionType ? TYPE_LABELS[record.promotionType] : "حذف ارتقاء"}</p>
            <p>منبع: {SOURCE_LABELS[record.source]}</p>
            <p>
              مبلغ:{" "}
              {record.amount != null ? `${formatCurrency(record.amount)} تومان` : "—"}
            </p>
            <p>
              مدت ویژه:{" "}
              {record.specialSaleDays != null
                ? `${record.specialSaleDays.toLocaleString("fa-IR")} روز`
                : "—"}
            </p>
            <p>سطح بعد: {record.promotionTier.toLocaleString("fa-IR")}</p>
            <p>تا: {toPersianDate(record.promotionUntil)}</p>
            <p>
              تخفیف:{" "}
              {record.promotionDiscountPercent != null
                ? `${record.promotionDiscountPercent.toLocaleString("fa-IR")}٪`
                : "—"}
            </p>
            <p>برچسب: {record.promotionStyleBadge || "—"}</p>
            <p>
              سطح قبل:{" "}
              {record.previousTier != null ? record.previousTier.toLocaleString("fa-IR") : "—"}
            </p>
            <p>تا قبل: {toPersianDate(record.previousUntil)}</p>
            <p>عامل: {actorName(record)}</p>
            <p>زمان ثبت: {toPersianDate(record.createdAt)}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link className="text-primary" href={`/admin/users?detail=${record.userId}`}>
                کاربر
              </Link>
              <Link className="text-primary" href={listingHref(record)}>
                مشاهده مورد
              </Link>
              <Link className="inline-flex items-center gap-1 text-primary" href="/admin/promotions">
                <Megaphone className="size-3.5" />
                مرکز ارتقاء
              </Link>
            </div>
          </div>
        ) : null}
      </AdminDetailSheet>
    </section>
  );
};
