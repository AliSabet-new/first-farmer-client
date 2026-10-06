"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { apiForm } from "@/lib/api-client";

type BroadcastKind = "classified" | "owner-product";

type BroadcastRow = {
  row: number;
  phone: string;
  title: string;
  ok: boolean;
  error?: string;
};

type BroadcastResult = {
  total: number;
  sent: number;
  failed: number;
  rows: BroadcastRow[];
};

const cards: Array<{ kind: BroadcastKind; title: string; hint: string }> = [
  {
    kind: "classified",
    title: "پیامک آگهی",
    hint: "الگوی جدا: FARAZ_SMS_BULK_ADV_PATTERN_ID",
  },
  {
    kind: "owner-product",
    title: "پیامک محصول",
    hint: "الگوی جدا: FARAZ_SMS_BULK_PRODUCT_PATTERN_ID",
  },
];

const BroadcastCard = ({ kind, title, hint }: { kind: BroadcastKind; title: string; hint: string }) => {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<BroadcastResult | null>(null);

  const send = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("فایل اکسل را انتخاب کنید.");
      const body = new FormData();
      body.append("kind", kind);
      body.append("file", file);
      return apiForm.post<{ data: BroadcastResult }>("/admin/sms-broadcast", { body });
    },
    onSuccess: (response) => {
      const data = response.data;
      setResult(data);
      toast.success(`${data.sent.toLocaleString("fa-IR")} پیامک ارسال شد.`);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "ارسال ناموفق بود.");
    },
  });

  return (
    <section className="rounded-2xl border bg-card p-4">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        فایل اکسل با ستون‌های «شماره» و «عنوان». عنوان داخل الگو با متغیر title می‌رود.
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      <label className="mt-4 flex cursor-pointer flex-col gap-2 text-sm">
        <span>فایل اکسل</span>
        <input
          type="file"
          accept=".xlsx,.xls"
          className="text-sm"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setResult(null);
          }}
        />
      </label>
      <Button className="mt-4" disabled={!file || send.isPending} onClick={() => send.mutate()}>
        {send.isPending ? "در حال ارسال..." : "ارسال پیامک‌ها"}
      </Button>
      {result ? (
        <div className="mt-4 space-y-2 text-sm">
          <p>
            {result.sent.toLocaleString("fa-IR")} ارسال شد، {result.failed.toLocaleString("fa-IR")} ناموفق از{" "}
            {result.total.toLocaleString("fa-IR")} ردیف.
          </p>
          <ul className="max-h-64 space-y-1 overflow-y-auto">
            {result.rows.map((row) => (
              <li key={row.row} className={row.ok ? "text-foreground" : "text-red-600"}>
                ردیف {row.row.toLocaleString("fa-IR")} — {row.title}
                {row.error ? ` — ${row.error}` : ""}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
};

export const AdminSmsBroadcastPage = () => (
  <div className="mx-auto flex max-w-3xl flex-col gap-4 p-4" dir="rtl">
    <div>
      <h1 className="text-lg font-semibold">ارسال پیامک از اکسل</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        آگهی و محصول الگوی جدا دارند. شناسه الگو را در env بگذارید؛ متغیر الگو فقط title است.
      </p>
    </div>
    {cards.map((card) => (
      <BroadcastCard key={card.kind} {...card} />
    ))}
  </div>
);
