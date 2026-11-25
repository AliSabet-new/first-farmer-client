"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import { FileSpreadsheet, MessageSquareQuote } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import type { ApiResponse } from "@/features/admin/api/admin.types";
import { PAGE_SIZE, toPersianDate } from "@/features/admin/utils/admin-format.utils";
import { apiForm, isNetworkFailure } from "@/lib/api-client";
import { cn } from "@/lib/utils";

type BroadcastKind = "classified" | "owner-product" | "inputs-equipment" | "product-supplier";
type KindCounts = Record<BroadcastKind, number>;

const EMPTY_COUNTS: KindCounts = {
  classified: 0,
  "owner-product": 0,
  "inputs-equipment": 0,
  "product-supplier": 0,
};

type PreviewRow = {
  row: number;
  phone: string;
  title: string;
  existingUser: boolean;
  userName: string | null;
  byKind?: KindCounts;
  keptByKind?: KindCounts;
  lastTitle: string;
  lastSentAt: string;
};

type BroadcastPreview = {
  total: number;
  rows: PreviewRow[];
};

type SendOutcome = {
  ok: boolean;
  error?: string;
};

type BroadcastResult = {
  sent: number;
  rows: Array<{ row: number; ok: boolean; error?: string; sentTitle: string }>;
};

type BroadcastContact = {
  phone: string;
  existingUser: boolean;
  userName: string | null;
  byKind: KindCounts;
  keptByKind?: KindCounts;
  lastTitle: string;
  lastSentAt: string;
};

type BroadcastContacts = {
  contacts: BroadcastContact[];
};

const KINDS: Array<{ kind: BroadcastKind; title: string }> = [
  { kind: "classified", title: "آگهی" },
  { kind: "owner-product", title: "محصول" },
  { kind: "inputs-equipment", title: "نهاده و تجهیزات" },
  { kind: "product-supplier", title: "تأمین‌کننده" },
];

const fa = (value: number) => value.toLocaleString("fa-IR");

const UserState = ({ existing, name }: { existing: boolean; name?: string | null }) => (
  <div className="space-y-1">
    <Badge variant={existing ? "default" : "outline"}>{existing ? "کاربر موجود" : "کاربر جدید"}</Badge>
    {name ? <p className="text-xs text-muted-foreground">{name}</p> : null}
  </div>
);

const PreviousFields = ({ byKind, keptByKind }: { byKind?: KindCounts; keptByKind?: KindCounts }) => {
  const counts = byKind ?? EMPTY_COUNTS;
  const kept = keptByKind ?? EMPTY_COUNTS;
  const sent = KINDS.filter((item) => counts[item.kind] > 0);
  const stored = KINDS.filter((item) => kept[item.kind] > 0 && counts[item.kind] === 0);
  if (sent.length === 0 && stored.length === 0) return <span className="text-sm text-muted-foreground">ارسال نشده</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {sent.map((item) => (
        <Badge key={item.kind} variant="outline">
          {item.title} · {fa(counts[item.kind])}
        </Badge>
      ))}
      {stored.map((item) => (
        <Badge key={`kept-${item.kind}`} variant="outline">
          {item.title} · در بانک
        </Badge>
      ))}
    </div>
  );
};

export const AdminSmsBroadcastPage = () => {
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<BroadcastKind>("classified");
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [preview, setPreview] = useState<BroadcastPreview | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [outcomes, setOutcomes] = useState<Record<number, SendOutcome>>({});

  const clearReview = () => {
    setPreview(null);
    setSelected([]);
    setOutcomes({});
    setFile(null);
    setFileKey((current) => current + 1);
  };

  const contactsQuery = useQuery({
    queryKey: ["admin", "sms-broadcast", "contacts"],
    queryFn: async () => (await adminApi.get<BroadcastContacts>("sms-broadcast/contacts")).data,
  });

  const checkFile = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("فایل اکسل را انتخاب کنید.");
      const body = new FormData();
      body.append("kind", kind);
      body.append("file", file);
      // Same-origin `/api/v1` rewrite only — never call the API host from the browser.
      return apiForm.post<ApiResponse<BroadcastPreview>>("/admin/sms-broadcast/preview", { body });
    },
    onSuccess: (response) => {
      setPreview(response.data);
      setSelected(response.data.rows.map((row) => row.row));
      setOutcomes({});
      setFile(null);
      setFileKey((current) => current + 1);
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : "بررسی فایل ناموفق بود.";
      toast.error(
        isNetworkFailure(error) || /cross.origin|cors|failed to fetch/i.test(message)
          ? "ارتباط با سرور قطع شد. صفحه را یک‌بار رفرش کنید و دوباره فایل را بررسی کنید."
          : message,
      );
    },
  });

  const send = useMutation({
    mutationFn: async () => {
      const rows = (preview?.rows ?? []).filter((row) => selected.includes(row.row));
      if (rows.length === 0) throw new Error("حداقل یک ردیف را برای ارسال انتخاب کنید.");
      return adminApi.post<
        BroadcastResult,
        { kind: BroadcastKind; rows: Array<{ row: number; phone: string; title: string }> }
      >("sms-broadcast/send", {
        kind,
        rows: rows.map((row) => ({ row: row.row, phone: row.phone, title: row.title })),
      });
    },
    onSuccess: async (response) => {
      const data = response.data;
      const byRow = new Map(data.rows.map((row) => [row.row, row]));
      setOutcomes((current) => {
        const next = { ...current };
        for (const row of data.rows) next[row.row] = { ok: row.ok, error: row.error };
        return next;
      });
      setSelected((current) => current.filter((rowNumber) => !byRow.get(rowNumber)?.ok));
      setPreview((current) =>
        current
          ? {
              ...current,
              rows: current.rows.map((row) => {
                if (!byRow.get(row.row)?.ok) return row;
                const counts = { ...(row.byKind ?? EMPTY_COUNTS) };
                counts[kind] += 1;
                return { ...row, byKind: counts, lastTitle: row.title, lastSentAt: new Date().toISOString() };
              }),
            }
          : current,
      );
      toast.success(`${fa(data.sent)} پیامک ارسال شد.`);
      await queryClient.invalidateQueries({ queryKey: ["admin", "sms-broadcast", "contacts"] });
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : "ارسال ناموفق بود.";
      toast.error(
        isNetworkFailure(error) || /cross.origin|cors|failed to fetch/i.test(message)
          ? "ارسال قطع شد (ارتباط با سرور). ردیف‌های ارسال‌شده حفظ شده‌اند؛ بقیه را دوباره بفرستید."
          : message,
      );
    },
  });

  const keep = useMutation({
    mutationFn: async () => {
      const rows = (preview?.rows ?? []).filter((row) => !row.existingUser);
      if (rows.length === 0) throw new Error("شماره غیرکاربری در این فایل نیست.");
      return adminApi.post<
        { kept: number; alreadyKept: number; skippedUsers: number },
        { kind: BroadcastKind; rows: Array<{ phone: string; title: string }> }
      >("sms-broadcast/keep", {
        kind,
        rows: rows.map((row) => ({ phone: row.phone, title: row.title })),
      });
    },
    onSuccess: async (response) => {
      const data = response.data;
      setPreview((current) =>
        current
          ? {
              ...current,
              rows: current.rows.map((row) => {
                if (row.existingUser) return row;
                const keptByKind = { ...(row.keptByKind ?? EMPTY_COUNTS) };
                keptByKind[kind] = Math.max(keptByKind[kind], 1);
                return { ...row, keptByKind };
              }),
            }
          : current,
      );
      toast.success(
        data.kept > 0
          ? `${fa(data.kept)} شماره غیرکاربر در بانک ${KINDS.find((item) => item.kind === kind)?.title ?? ""} ذخیره شد.`
          : "این شماره‌ها قبلاً در بانک هستند.",
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", "sms-broadcast", "contacts"] });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "ذخیره در بانک ناموفق بود.");
    },
  });

  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const activeKind = KINDS.find((item) => item.kind === kind) ?? KINDS[0];

  const toggleRow = (rowNumber: number, checked: boolean) => {
    setSelected((current) =>
      checked ? [...new Set([...current, rowNumber])] : current.filter((item) => item !== rowNumber),
    );
  };

  const columns = useMemo<ColumnDef<PreviewRow>[]>(
    () => [
      {
        id: "pick",
        header: "",
        cell: ({ row }) => (
          <Checkbox
            checked={selectedSet.has(row.original.row)}
            onCheckedChange={(value) => toggleRow(row.original.row, value === true)}
            aria-label="انتخاب برای ارسال"
          />
        ),
      },
      {
        accessorKey: "phone",
        header: "شماره",
        cell: ({ row }) => <span dir="ltr">{row.original.phone}</span>,
      },
      { accessorKey: "title", header: "عنوان" },
      {
        id: "user",
        header: "کاربر",
        cell: ({ row }) => <UserState existing={row.original.existingUser} name={row.original.userName} />,
      },
      {
        id: "before",
        header: "پیامک قبلی",
        cell: ({ row }) => (
          <div className="space-y-1">
            <PreviousFields byKind={row.original.byKind} keptByKind={row.original.keptByKind} />
            {row.original.lastTitle ? (
              <p className="text-xs text-muted-foreground">
                {row.original.lastTitle} · {toPersianDate(row.original.lastSentAt)}
              </p>
            ) : null}
          </div>
        ),
      },
      {
        id: "outcome",
        header: "",
        cell: ({ row }) => {
          const outcome = outcomes[row.original.row];
          if (!outcome) return null;
          return outcome.ok ? (
            <Badge>ارسال شد</Badge>
          ) : (
            <Badge variant="outline" className="border-red-200 text-red-700">
              {outcome.error || "ناموفق"}
            </Badge>
          );
        },
      },
    ],
    [outcomes, selectedSet],
  );

  const contactColumns = useMemo<ColumnDef<BroadcastContact>[]>(
    () => [
      {
        accessorKey: "phone",
        header: "شماره",
        cell: ({ row }) => <span dir="ltr">{row.original.phone}</span>,
      },
      {
        id: "user",
        header: "کاربر",
        cell: ({ row }) => <UserState existing={row.original.existingUser} name={row.original.userName} />,
      },
      {
        id: "before",
        header: "زمینه",
        cell: ({ row }) => <PreviousFields byKind={row.original.byKind} keptByKind={row.original.keptByKind} />,
      },
      {
        accessorKey: "lastTitle",
        header: "آخرین عنوان",
        cell: ({ row }) => row.original.lastTitle || "—",
      },
      {
        accessorKey: "lastSentAt",
        header: "آخرین ارسال",
        cell: ({ row }) => toPersianDate(row.original.lastSentAt),
      },
    ],
    [],
  );

  const contacts = contactsQuery.data?.contacts ?? [];

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title="ارسال پیامک"
        description="ستون اول شماره است و ستون دوم عنوان. اول فایل بررسی می‌شود، بعد ردیف‌ها را برای ارسال انتخاب می‌کنید."
      />

      <div className="flex flex-wrap gap-2">
        {KINDS.map((item) => (
          <Button
            key={item.kind}
            type="button"
            size="sm"
            variant={item.kind === kind ? "default" : "outline"}
            onClick={() => setKind(item.kind)}
          >
            {item.title}
          </Button>
        ))}
      </div>

      <form
        className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
        onSubmit={(event) => {
          event.preventDefault();
          checkFile.mutate();
        }}
      >
        <label className="inline-flex min-w-0 cursor-pointer items-center gap-2 text-sm">
          <FileSpreadsheet className="size-4 shrink-0" />
          <span className="truncate">{file ? file.name : `فایل اکسل ${activeKind.title}`}</span>
          <input
            key={fileKey}
            type="file"
            accept=".xlsx,.xls"
            className="sr-only"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </label>
        <Button type="submit" disabled={!file || checkFile.isPending}>
          {checkFile.isPending ? "در حال بررسی..." : "بررسی فایل"}
        </Button>
      </form>

      {preview ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {fa(preview.total)} شماره · {fa(selected.length)} انتخاب شده برای {activeKind.title}
            </p>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => setSelected(preview.rows.map((row) => row.row))}>
                همه
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setSelected([])}>
                هیچ‌کدام
              </Button>
            </div>
          </div>
          <DataTable
            data={preview.rows}
            isLoading={checkFile.isPending}
            config={{
              columns,
              search: { placeholder: "شماره یا عنوان...", mode: "client", field: ["phone", "title", "userName"] },
              pagination: { mode: "client", pageSize: PAGE_SIZE },
              emptyState: { icon: MessageSquareQuote, title: "ردیفی نیست", description: "فایل شماره قابل بررسی نداشت." },
            }}
          />
          <div className={cn("flex flex-wrap justify-end gap-2")}>
            <Button
              type="button"
              variant="outline"
              disabled={send.isPending || keep.isPending || !preview.rows.some((row) => !row.existingUser)}
              onClick={() => keep.mutate()}
            >
              {keep.isPending ? "در حال ذخیره..." : "ذخیره غیرکاربرها در بانک"}
            </Button>
            <Button type="button" variant="outline" disabled={send.isPending || keep.isPending} onClick={clearReview}>
              انصراف
            </Button>
            <Button type="button" disabled={selected.length === 0 || send.isPending} onClick={() => send.mutate()}>
              {send.isPending ? "در حال ارسال..." : `ارسال ${fa(selected.length)} پیامک`}
            </Button>
          </div>
        </div>
      ) : null}

      <div className="space-y-3">
        <h2 className="font-medium">پیامک‌های قبلی</h2>
        <DataTable
          data={contacts}
          isLoading={contactsQuery.isLoading}
          config={{
            columns: contactColumns,
            search: { placeholder: "شماره یا نام...", mode: "client", field: ["phone", "userName", "lastTitle"] },
            pagination: { mode: "client", pageSize: PAGE_SIZE },
            emptyState: {
              icon: MessageSquareQuote,
              title: "هنوز پیامکی ثبت نشده",
              description: "بعد از ارسال، هر شماره با زمینه ارسال اینجا می‌ماند.",
            },
          }}
        />
      </div>
    </section>
  );
};
