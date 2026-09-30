"use client";

import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { CreditCard } from "lucide-react";

import { DataTable } from "@/components/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  useBillingPayment,
  useBillingPayments,
  useRetryBillingPayment,
  type BillingPayment,
} from "@/features/admin/billing/api/use-admin-billing.api";
import {
  FULFILLMENT_STATUS_LABELS,
  PAYMENT_PURPOSE_LABELS,
  PAYMENT_STATUS_LABELS,
  labelOf,
  personName,
  toman,
} from "@/features/admin/billing/billing-labels";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";
import { useDebounce } from "@/hooks/use-debounce";

const options = (map: Record<string, string>) => [
  { value: "", label: "همه" },
  ...Object.entries(map).map(([value, label]) => ({ value, label })),
];

export const AdminBillingPaymentsPage = () => {
  const { openEdit, recordId } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [fulfillmentStatus, setFulfillmentStatus] = useState("");
  const [purpose, setPurpose] = useState("");
  const debounced = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const { data, isLoading } = useBillingPayments({
    page: pageIndex,
    limit: PAGE_SIZE,
    search: debounced || undefined,
    status: status || undefined,
    fulfillmentStatus: fulfillmentStatus || undefined,
    purpose: purpose || undefined,
  });
  const detail = useBillingPayment(recordId);
  const retry = useRetryBillingPayment();
  const rows = data?.data ?? [];
  const pagination = data?.pagination;

  const columns = useMemo<ColumnDef<BillingPayment>[]>(
    () => [
      { id: "user", header: "کاربر", cell: ({ row }) => personName(row.original) },
      { accessorKey: "userPhone", header: "موبایل", cell: ({ row }) => <span dir="ltr">{row.original.userPhone}</span> },
      { id: "purpose", header: "موضوع", cell: ({ row }) => labelOf(PAYMENT_PURPOSE_LABELS, row.original.purpose) },
      { id: "amount", header: "مبلغ", cell: ({ row }) => toman(row.original.amount) },
      { id: "status", header: "وضعیت", cell: ({ row }) => <Badge variant="secondary">{labelOf(PAYMENT_STATUS_LABELS, row.original.status)}</Badge> },
      { id: "fulfillment", header: "تکمیل", cell: ({ row }) => labelOf(FULFILLMENT_STATUS_LABELS, row.original.fulfillmentStatus) },
      { id: "date", header: "تاریخ", cell: ({ row }) => toPersianDate(row.original.createdAt) },
    ],
    [],
  );

  const payment = detail.data;
  const canRetry = payment?.status === "PAID" && (payment.fulfillmentStatus === "FAILED" || payment.fulfillmentStatus === "PENDING");

  return (
    <section className="space-y-4">
      <AdminPageHeader title="پرداخت‌های درگاه" description="همه پرداخت‌های سپ، وضعیت بانک و تکمیل سفارش" />
      <div className="grid gap-3 sm:grid-cols-3">
        <AdminSelectField label="وضعیت پرداخت" value={status || null} onChange={(value) => { setStatus(value ?? ""); setPageIndex(0); }} options={options(PAYMENT_STATUS_LABELS)} />
        <AdminSelectField label="تکمیل" value={fulfillmentStatus || null} onChange={(value) => { setFulfillmentStatus(value ?? ""); setPageIndex(0); }} options={options(FULFILLMENT_STATUS_LABELS)} />
        <AdminSelectField label="موضوع" value={purpose || null} onChange={(value) => { setPurpose(value ?? ""); setPageIndex(0); }} options={options(PAYMENT_PURPOSE_LABELS)} />
      </div>
      <DataTable
        data={rows}
        isLoading={isLoading}
        config={{
          columns,
          search: { placeholder: "موبایل، رسید، شناسه...", mode: "server", value: search, onChange: (value) => { setSearch(value); setPageIndex(0); } },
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
          emptyState: { icon: CreditCard, title: "پرداختی نیست", description: "فیلتر را عوض کنید." },
        }}
      />
      <AdminDetailSheet title="جزئیات پرداخت" description={payment ? personName(payment) : undefined} isLoading={detail.isLoading}>
        {payment ? (
          <div className="space-y-3 text-sm">
            <p>مبلغ: {toman(payment.amount)}</p>
            <p>موضوع: {labelOf(PAYMENT_PURPOSE_LABELS, payment.purpose)}</p>
            <p>وضعیت: {labelOf(PAYMENT_STATUS_LABELS, payment.status)} / {labelOf(FULFILLMENT_STATUS_LABELS, payment.fulfillmentStatus)}</p>
            <p dir="ltr">ResNum: {payment.resNum || "—"}</p>
            <p dir="ltr">RefNum: {payment.refNum || "—"}</p>
            <p dir="ltr">RRN: {payment.rrn || "—"}</p>
            <p>دلیل خطا: {payment.failureReason || "—"}</p>
            <p>پرداخت: {toPersianDate(payment.paidAt)}</p>
            {canRetry ? (
              <Button type="button" disabled={retry.isPending} onClick={() => retry.mutate(payment.id)}>
                تلاش دوباره برای تکمیل
              </Button>
            ) : null}
          </div>
        ) : null}
      </AdminDetailSheet>
    </section>
  );
};
