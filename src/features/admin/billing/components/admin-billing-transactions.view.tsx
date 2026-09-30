"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { Wallet } from "lucide-react";

import { DataTable } from "@/components/table";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  useBillingTransaction,
  useBillingTransactions,
  type BillingTransaction,
} from "@/features/admin/billing/api/use-admin-billing.api";
import { TX_TYPE_LABELS, labelOf, personName, toman } from "@/features/admin/billing/billing-labels";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";
import { useDebounce } from "@/hooks/use-debounce";

const typeOptions = [
  { value: "", label: "همه" },
  ...Object.entries(TX_TYPE_LABELS).map(([value, label]) => ({ value, label })),
];

export const AdminBillingTransactionsPage = () => {
  const { openEdit, recordId } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const debounced = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const { data, isLoading } = useBillingTransactions({
    page: pageIndex,
    limit: PAGE_SIZE,
    search: debounced || undefined,
    type: type || undefined,
  });
  const detail = useBillingTransaction(recordId);
  const rows = data?.data ?? [];
  const pagination = data?.pagination;

  const columns = useMemo<ColumnDef<BillingTransaction>[]>(
    () => [
      { id: "user", header: "کاربر", cell: ({ row }) => personName(row.original) },
      { id: "type", header: "نوع", cell: ({ row }) => labelOf(TX_TYPE_LABELS, row.original.type) },
      { id: "amount", header: "مبلغ", cell: ({ row }) => toman(row.original.amount) },
      { id: "after", header: "موجودی بعد", cell: ({ row }) => toman(row.original.balanceAfter) },
      { id: "desc", header: "شرح", cell: ({ row }) => row.original.description || "—" },
      { id: "date", header: "تاریخ", cell: ({ row }) => toPersianDate(row.original.createdAt) },
    ],
    [],
  );

  const tx = detail.data;

  return (
    <section className="space-y-4">
      <AdminPageHeader title="دفتر کل کیف پول" description="همه حرکت‌های نقد، هدیه و امانت" />
      <AdminSelectField label="نوع تراکنش" value={type || null} onChange={(value) => { setType(value ?? ""); setPageIndex(0); }} options={typeOptions} />
      <DataTable
        data={rows}
        isLoading={isLoading}
        config={{
          columns,
          search: { placeholder: "موبایل، کد مرجع، شرح...", mode: "server", value: search, onChange: (value) => { setSearch(value); setPageIndex(0); } },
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
          emptyState: { icon: Wallet, title: "تراکنشی نیست", description: "فیلتر را عوض کنید." },
        }}
      />
      <AdminDetailSheet title="جزئیات تراکنش" isLoading={detail.isLoading}>
        {tx ? (
          <div className="space-y-2 text-sm">
            <p>کاربر: {personName(tx)} — <span dir="ltr">{tx.userPhone}</span></p>
            <p>نوع: {labelOf(TX_TYPE_LABELS, tx.type)} / {tx.status}</p>
            <p>مبلغ: {toman(tx.amount)}</p>
            <p>موجودی نقد بعد: {toman(tx.balanceAfter)}</p>
            <p>هدیه بعد: {toman(tx.bonusAfter)}</p>
            <p>امانت بعد: {toman(tx.heldAfter)}</p>
            <p>شرح: {tx.description || "—"}</p>
            <p dir="ltr">مرجع: {tx.referenceCode || "—"}</p>
            <Link className="text-primary" href={`/admin/users?detail=${tx.userId}`}>
              باز کردن کاربر
            </Link>
          </div>
        ) : null}
      </AdminDetailSheet>
    </section>
  );
};
