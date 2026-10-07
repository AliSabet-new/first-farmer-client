"use client";

import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { FileSpreadsheet, MessageSquareQuote } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import type { ApiResponse } from "@/features/admin/api/admin.types";
import { PAGE_SIZE } from "@/features/admin/utils/admin-format.utils";
import { apiForm } from "@/lib/api-client";
import { cn } from "@/lib/utils";

type BroadcastKind = "classified" | "owner-product" | "inputs-equipment" | "product-supplier";
type StatusFilter = "" | "SENT" | "FAILED";

type BroadcastRow = {
  row: number;
  phone: string;
  title: string;
  sentTitle: string;
  ok: boolean;
  error?: string;
};

type BroadcastResult = {
  kind: BroadcastKind;
  total: number;
  sent: number;
  failed: number;
  rows: BroadcastRow[];
};

const KINDS: Array<{ kind: BroadcastKind; title: string; hint: string }> = [
  { kind: "classified", title: "آگهی", hint: "الگوی جدا برای آگهی" },
  { kind: "owner-product", title: "محصول", hint: "الگوی جدا برای محصول" },
  { kind: "inputs-equipment", title: "دعوت نهاده و تجهیزات", hint: "همان اکسل شماره و عنوان. هر دو داخل الگو می‌روند." },
  { kind: "product-supplier", title: "دعوت تأمین‌کننده محصول", hint: "همان اکسل شماره و عنوان. هر دو داخل الگو می‌روند." },
];

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "", label: "همه" },
  { value: "SENT", label: "ارسال‌شده" },
  { value: "FAILED", label: "ناموفق" },
];

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-lg border bg-card p-4">
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className="mt-1 text-lg font-semibold">{value}</p>
  </div>
);

export const AdminSmsBroadcastPage = () => {
  const [kind, setKind] = useState<BroadcastKind>("classified");
  const [status, setStatus] = useState<StatusFilter>("");
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [results, setResults] = useState<Partial<Record<BroadcastKind, BroadcastResult>>>({});

  const send = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("فایل اکسل را انتخاب کنید.");
      const body = new FormData();
      body.append("kind", kind);
      body.append("file", file);
      return apiForm.post<ApiResponse<BroadcastResult>>("/admin/sms-broadcast", { body });
    },
    onSuccess: (response) => {
      const data = response.data;
      setResults((current) => ({ ...current, [kind]: data }));
      setFile(null);
      setFileKey((current) => current + 1);
      setStatus("");
      toast.success(`${data.sent.toLocaleString("fa-IR")} پیامک ارسال شد.`);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "ارسال ناموفق بود.");
    },
  });

  const result = results[kind] ?? null;
  const rows = useMemo(() => {
    const source = result?.rows ?? [];
    if (status === "SENT") return source.filter((row) => row.ok);
    if (status === "FAILED") return source.filter((row) => !row.ok);
    return source;
  }, [result, status]);

  const columns = useMemo<ColumnDef<BroadcastRow>[]>(
    () => [
      {
        accessorKey: "phone",
        header: "شماره",
        cell: ({ row }) => <span dir="ltr">{row.original.phone}</span>,
      },
      { accessorKey: "title", header: "عنوان" },
      {
        accessorKey: "sentTitle",
        header: "عنوان در پیامک",
        cell: ({ row }) => <span className="text-muted-foreground">{row.original.sentTitle}</span>,
      },
      {
        id: "status",
        header: "وضعیت",
        cell: ({ row }) => (
          <div className="space-y-1">
            {row.original.ok ? (
              <Badge>ارسال شد</Badge>
            ) : (
              <Badge variant="outline" className="border-red-200 text-red-700">
                ناموفق
              </Badge>
            )}
            {row.original.error ? <p className="text-xs text-red-600">{row.original.error}</p> : null}
          </div>
        ),
      },
    ],
    [],
  );

  const activeKind = KINDS.find((item) => item.kind === kind) ?? KINDS[0];

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title="ارسال پیامک"
        description="اکسل با ستون‌های شماره و عنوان. هر نوع الگوی جدا دارد و عنوان با متغیر title می‌رود."
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {KINDS.map((item) => {
          const selected = item.kind === kind;
          return (
            <button
              key={item.kind}
              type="button"
              className={cn(
                "rounded-lg border bg-card p-4 text-right transition-colors",
                selected ? "border-primary bg-primary/5" : "hover:bg-muted/40",
              )}
              onClick={() => {
                setKind(item.kind);
                setFile(null);
                setStatus("");
              }}
            >
              <p className="font-medium">{item.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{item.hint}</p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="ردیف‌های فایل" value={(result?.total ?? 0).toLocaleString("fa-IR")} />
        <Stat label="ارسال شد" value={(result?.sent ?? 0).toLocaleString("fa-IR")} />
        <Stat label="ناموفق" value={(result?.failed ?? 0).toLocaleString("fa-IR")} />
      </div>

      <form
        className="rounded-lg border bg-card p-4"
        onSubmit={(event) => {
          event.preventDefault();
          send.mutate();
        }}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-2">
            <p className="font-medium">فایل اکسل {activeKind.title}</p>
            <p className="text-sm text-muted-foreground">
              {kind === "inputs-equipment" || kind === "product-supplier"
                ? "ستون‌ها: شماره و عنوان. عنوان و شماره هر دو داخل الگو می‌روند."
                : "ستون‌ها: شماره و عنوان. عنوان داخل الگو با متغیر title می‌رود."}
            </p>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-dashed px-3 py-2 text-sm hover:bg-muted/40">
              <FileSpreadsheet className="size-4" />
              <span className="truncate">{file ? file.name : "انتخاب فایل xlsx"}</span>
              <input
                key={fileKey}
                type="file"
                accept=".xlsx,.xls"
                className="sr-only"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
            </label>
          </div>
          <Button type="submit" disabled={!file || send.isPending}>
            {send.isPending ? "در حال ارسال..." : `ارسال پیامک ${activeKind.title}`}
          </Button>
        </div>
      </form>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-medium">نتیجه ارسال {activeKind.title}</h2>
          <div className="flex gap-1">
            {STATUS_FILTERS.map((item) => (
              <Button
                key={item.label}
                type="button"
                size="sm"
                variant={status === item.value ? "default" : "outline"}
                onClick={() => setStatus(item.value)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>
        <DataTable
          data={rows}
          isLoading={send.isPending}
          config={{
            columns,
            search: {
              placeholder: "شماره یا عنوان...",
              mode: "client",
              field: ["phone", "title"],
            },
            pagination: { mode: "client", pageSize: PAGE_SIZE },
            emptyState: {
              icon: MessageSquareQuote,
              title: result ? "موردی با این فیلتر نیست" : "هنوز ارسالی انجام نشده",
              description: result
                ? "فیلتر را عوض کنید."
                : "بعد از ارسال، شماره‌های موفق و ناموفق همین فایل اینجا نشان داده می‌شود.",
            },
          }}
        />
      </div>
    </section>
  );
};
