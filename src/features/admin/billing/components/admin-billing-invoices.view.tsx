"use client";

import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Receipt } from "lucide-react";

import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { AdminSelectField } from "@/features/admin/components/admin-form-fields.view";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  useBillingInvoice,
  useBillingInvoices,
  useIssueBillingInvoice,
  useVoidBillingInvoice,
  type BillingInvoice,
} from "@/features/admin/billing/api/use-admin-billing.api";
import { INVOICE_SOURCE_LABELS, INVOICE_STATUS_LABELS, labelOf, personName, toman } from "@/features/admin/billing/billing-labels";
import { ADMIN_SEARCH_DEBOUNCE_MS, PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";
import { useDebounce } from "@/hooks/use-debounce";

const statusOptions = [
  { value: "", label: "همه" },
  ...Object.entries(INVOICE_STATUS_LABELS).map(([value, label]) => ({ value, label })),
];

export const AdminBillingInvoicesPage = () => {
  const { openEdit, recordId } = useAdminUrlSheet();
  const [pageIndex, setPageIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sourceType, setSourceType] = useState<"PAYMENT" | "WALLET_PURCHASE" | "MANUAL">("PAYMENT");
  const [sourceId, setSourceId] = useState("");
  const [manualUserId, setManualUserId] = useState("");
  const [manualAmount, setManualAmount] = useState("");
  const [manualTitle, setManualTitle] = useState("");
  const debounced = useDebounce(search, ADMIN_SEARCH_DEBOUNCE_MS);
  const { data, isLoading } = useBillingInvoices({
    page: pageIndex,
    limit: PAGE_SIZE,
    search: debounced || undefined,
    status: status || undefined,
  });
  const detail = useBillingInvoice(recordId);
  const issue = useIssueBillingInvoice();
  const voidInvoice = useVoidBillingInvoice();
  const rows = data?.data ?? [];
  const pagination = data?.pagination;

  const columns = useMemo<ColumnDef<BillingInvoice>[]>(
    () => [
      { id: "user", header: "کاربر", cell: ({ row }) => personName(row.original) },
      { accessorKey: "title", header: "عنوان" },
      { id: "source", header: "منبع", cell: ({ row }) => labelOf(INVOICE_SOURCE_LABELS, row.original.sourceType) },
      { id: "amount", header: "مبلغ", cell: ({ row }) => toman(row.original.amount) },
      { id: "status", header: "وضعیت", cell: ({ row }) => labelOf(INVOICE_STATUS_LABELS, row.original.status) },
      { id: "date", header: "صدور", cell: ({ row }) => toPersianDate(row.original.issuedAt) },
    ],
    [],
  );

  const invoice = detail.data;

  return (
    <section className="space-y-4">
      <AdminPageHeader title="صورتحساب‌ها" description="صدور از پرداخت موفق یا خرید کیف پول، و ابطال" />
      <form
        className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (sourceType === "MANUAL") {
            issue.mutate({
              sourceType: "MANUAL",
              userId: Number(manualUserId),
              amount: Number(manualAmount),
              title: manualTitle,
            });
            return;
          }
          issue.mutate({ sourceType, sourceId });
        }}
      >
        <AdminSelectField
          label="نوع صدور"
          value={sourceType}
          onChange={(value) => setSourceType(value === "WALLET_PURCHASE" || value === "MANUAL" ? value : "PAYMENT")}
          options={[
            { value: "PAYMENT", label: "از پرداخت درگاه" },
            { value: "WALLET_PURCHASE", label: "از خرید کیف پول" },
            { value: "MANUAL", label: "دستی" },
          ]}
        />
        {sourceType === "MANUAL" ? (
          <>
            <div className="space-y-1">
              <Label>شناسه کاربر</Label>
              <Input value={manualUserId} onChange={(event) => setManualUserId(event.target.value)} dir="ltr" />
            </div>
            <div className="space-y-1">
              <Label>مبلغ</Label>
              <Input value={manualAmount} onChange={(event) => setManualAmount(event.target.value)} dir="ltr" />
            </div>
            <div className="space-y-1">
              <Label>عنوان</Label>
              <Input value={manualTitle} onChange={(event) => setManualTitle(event.target.value)} />
            </div>
          </>
        ) : (
          <div className="space-y-1">
            <Label>{sourceType === "PAYMENT" ? "شناسه پرداخت" : "شناسه تراکنش"}</Label>
            <Input value={sourceId} onChange={(event) => setSourceId(event.target.value)} dir="ltr" />
          </div>
        )}
        <div className="flex items-end">
          <Button type="submit" disabled={issue.isPending}>صدور صورتحساب</Button>
        </div>
      </form>
      <AdminSelectField label="وضعیت" value={status || null} onChange={(value) => { setStatus(value ?? ""); setPageIndex(0); }} options={statusOptions} />
      <DataTable
        data={rows}
        isLoading={isLoading}
        config={{
          columns,
          search: { placeholder: "موبایل، عنوان، شناسه...", mode: "server", value: search, onChange: (value) => { setSearch(value); setPageIndex(0); } },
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
          emptyState: { icon: Receipt, title: "صورتحسابی نیست", description: "از فرم بالا یکی صادر کنید." },
        }}
      />
      <AdminDetailSheet title={invoice?.title || "صورتحساب"} isLoading={detail.isLoading}>
        {invoice ? (
          <div className="space-y-3 text-sm print:text-black">
            <p>شماره: <span dir="ltr">{invoice.publicId}</span></p>
            <p>کاربر: {personName(invoice)} — <span dir="ltr">{invoice.userPhone}</span></p>
            <p>وضعیت: {labelOf(INVOICE_STATUS_LABELS, invoice.status)}</p>
            <p>منبع: {labelOf(INVOICE_SOURCE_LABELS, invoice.sourceType)} {invoice.sourceId ? `#${invoice.sourceId}` : ""}</p>
            <p>مبلغ: {toman(invoice.amount)}</p>
            <p>صدور: {toPersianDate(invoice.issuedAt)}</p>
            {invoice.description ? <p>{invoice.description}</p> : null}
            {Array.isArray(invoice.lineItems) ? (
              <ul className="space-y-1">
                {invoice.lineItems.map((line, index) => (
                  <li key={index} className="flex justify-between border-b py-1">
                    <span>{line.label}</span>
                    <span>{toman(line.amount)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {invoice.status === "ISSUED" ? (
              <Button
                type="button"
                variant="destructive"
                disabled={voidInvoice.isPending}
                onClick={() => {
                  if (!window.confirm("این صورتحساب باطل شود؟")) return;
                  voidInvoice.mutate(invoice.id);
                }}
              >
                ابطال
              </Button>
            ) : null}
          </div>
        ) : null}
      </AdminDetailSheet>
    </section>
  );
};
