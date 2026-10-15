"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import type { ApiResponse } from "@/features/admin/api/admin.types";
import { api } from "@/lib/api-client";

type PromptSettings = {
  promptEnabled: boolean;
  promptDelaySeconds: number;
  promptTitle: string;
  promptBody: string;
  promptAcceptLabel: string;
  promptDismissLabel: string;
};

type PromptRecord = {
  value: PromptSettings;
};

type PushStats = {
  enabled: boolean;
  devices: number;
  users: number;
};

type PushSubscriber = {
  id: number;
  firstName: string | null;
  lastName: string | null;
  phone: string;
  username: string | null;
  devices: number;
  acceptedAt: string | null;
};

type PushSubscribers = {
  data: PushSubscriber[];
  pagination: {
    page: number;
    total: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

const displayName = (row: PushSubscriber) => {
  const name = [row.firstName, row.lastName].filter(Boolean).join(" ").trim();
  return name || row.username || "بدون نام";
};

const formatWhen = (value: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("fa-IR", { dateStyle: "medium", timeStyle: "short" });
};

const emptyPrompt: PromptSettings = {
  promptEnabled: true,
  promptDelaySeconds: 2,
  promptTitle: "",
  promptBody: "",
  promptAcceptLabel: "",
  promptDismissLabel: "",
};

export const AdminWebPushPage = () => {
  const [prompt, setPrompt] = useState<PromptSettings>(emptyPrompt);
  const [audience, setAudience] = useState<"public" | "user">("public");
  const [phone, setPhone] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [actionUrl, setActionUrl] = useState("");
  const [subscriberSearch, setSubscriberSearch] = useState("");
  const [subscriberPage, setSubscriberPage] = useState(0);

  const settingsQuery = useQuery({
    queryKey: ["admin", "web-push-prompt"],
    queryFn: () => api.get<ApiResponse<PromptRecord>>("/admin/platform-settings/web_push_prompt"),
  });
  const statsQuery = useQuery({
    queryKey: ["admin", "web-push-stats"],
    queryFn: () => api.get<ApiResponse<PushStats>>("/admin/web-push/stats"),
  });
  const subscribersQuery = useQuery({
    queryKey: ["admin", "web-push-subscribers", subscriberSearch, subscriberPage],
    queryFn: () =>
      api.get<ApiResponse<PushSubscribers>>("/admin/web-push/subscribers", {
        params: {
          page: subscriberPage,
          limit: 20,
          search: subscriberSearch.trim() || undefined,
        },
      }),
  });

  useEffect(() => {
    const value = settingsQuery.data?.data?.value;
    if (value) setPrompt(value);
  }, [settingsQuery.data]);

  const savePrompt = useMutation({
    mutationFn: () =>
      api.patch<ApiResponse<PromptRecord>>("/admin/platform-settings/web_push_prompt", {
        body: prompt,
      }),
    onSuccess: () => toast.success("کارت اجازه اعلان ذخیره شد"),
  });

  const send = useMutation({
    mutationFn: () =>
      api.post<ApiResponse<{ sent?: number; audience: string }>>("/admin/web-push/send", {
        body: {
          audience,
          phone: audience === "user" ? phone : undefined,
          title,
          message,
          actionUrl: actionUrl.trim() || undefined,
        },
      }),
    onSuccess: (response) => {
      const sent = response.data?.sent;
      toast.success(sent == null ? "اعلان ارسال شد" : `اعلان به ${sent.toLocaleString("fa-IR")} دستگاه رسید`);
      setTitle("");
      setMessage("");
      void statsQuery.refetch();
    },
  });

  const stats = statsQuery.data?.data;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="اعلان مرورگر"
        description="ببینید چه کسانی اجازه اعلان مرورگر را داده‌اند، کارت اجازه را تنظیم کنید و اعلان بفرستید."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="دستگاه‌های فعال" value={stats?.devices ?? 0} />
        <Stat label="کاربران" value={stats?.users ?? 0} />
        <Stat label="ارسال" value={stats?.enabled ? "آماده" : "کلید تنظیم نشده"} />
      </div>

      <section className="space-y-4 rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">کسانی که اجازه داده‌اند</h2>
            <p className="text-sm text-muted-foreground">
              {(subscribersQuery.data?.data.pagination.total ?? 0).toLocaleString("fa-IR")} نفر اعلان مرورگر را قبول کرده‌اند.
            </p>
          </div>
          <label className="block w-full max-w-xs space-y-1 text-sm">
            <span className="text-muted-foreground">جستجو با نام یا شماره</span>
            <Input
              value={subscriberSearch}
              onChange={(event) => {
                setSubscriberSearch(event.target.value);
                setSubscriberPage(0);
              }}
            />
          </label>
        </div>

        {subscribersQuery.isLoading ? (
          <p className="text-sm text-muted-foreground">در حال بارگذاری…</p>
        ) : subscribersQuery.isError ? (
          <p className="text-sm text-destructive">فهرست کاربران بارگذاری نشد.</p>
        ) : (subscribersQuery.data?.data.data.length ?? 0) === 0 ? (
          <p className="text-sm text-muted-foreground">
            {subscriberSearch.trim() ? "کاربری با این مشخصات پیدا نشد." : "هنوز کسی اعلان مرورگر را قبول نکرده است."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="px-2 py-2 text-right font-medium">نام</th>
                  <th className="px-2 py-2 text-right font-medium">موبایل</th>
                  <th className="px-2 py-2 text-right font-medium">دستگاه</th>
                  <th className="px-2 py-2 text-right font-medium">زمان قبول</th>
                </tr>
              </thead>
              <tbody>
                {subscribersQuery.data?.data.data.map((row) => (
                  <tr key={row.id} className="border-b last:border-0">
                    <td className="px-2 py-2 font-medium">{displayName(row)}</td>
                    <td className="px-2 py-2" dir="ltr">
                      {row.phone}
                    </td>
                    <td className="px-2 py-2">{row.devices.toLocaleString("fa-IR")}</td>
                    <td className="px-2 py-2">{formatWhen(row.acceptedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(subscribersQuery.data?.data.pagination.hasPreviousPage ||
          subscribersQuery.data?.data.pagination.hasNextPage) && (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!subscribersQuery.data?.data.pagination.hasPreviousPage}
              onClick={() => setSubscriberPage((page) => Math.max(0, page - 1))}
            >
              قبلی
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!subscribersQuery.data?.data.pagination.hasNextPage}
              onClick={() => setSubscriberPage((page) => page + 1)}
            >
              بعدی
            </Button>
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-4">
        <h2 className="text-sm font-semibold">کارت اجازه روی سایت</h2>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={prompt.promptEnabled}
            onChange={(event) => setPrompt((current) => ({ ...current, promptEnabled: event.target.checked }))}
          />
          نمایش کارت اجازه اعلان
        </label>
        <label className="block space-y-1 text-sm">
          <span className="text-muted-foreground">تأخیر نمایش (ثانیه)</span>
          <Input
            type="number"
            min={0}
            max={30}
            value={prompt.promptDelaySeconds}
            onChange={(event) =>
              setPrompt((current) => ({ ...current, promptDelaySeconds: Number(event.target.value) }))
            }
          />
        </label>
        <Field label="عنوان" value={prompt.promptTitle} onChange={(promptTitle) => setPrompt((c) => ({ ...c, promptTitle }))} />
        <label className="block space-y-1 text-sm">
          <span className="text-muted-foreground">متن</span>
          <Textarea
            value={prompt.promptBody}
            onChange={(event) => setPrompt((current) => ({ ...current, promptBody: event.target.value }))}
            rows={3}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="دکمه تأیید"
            value={prompt.promptAcceptLabel}
            onChange={(promptAcceptLabel) => setPrompt((c) => ({ ...c, promptAcceptLabel }))}
          />
          <Field
            label="دکمه انصراف"
            value={prompt.promptDismissLabel}
            onChange={(promptDismissLabel) => setPrompt((c) => ({ ...c, promptDismissLabel }))}
          />
        </div>
        <Button type="button" disabled={savePrompt.isPending} onClick={() => savePrompt.mutate()}>
          ذخیره کارت
        </Button>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-4">
        <h2 className="text-sm font-semibold">ارسال اعلان</h2>
        <div className="flex gap-2">
          <Button type="button" variant={audience === "public" ? "default" : "outline"} onClick={() => setAudience("public")}>
            عمومی
          </Button>
          <Button type="button" variant={audience === "user" ? "default" : "outline"} onClick={() => setAudience("user")}>
            یک کاربر
          </Button>
        </div>
        {audience === "user" ? (
          <Field label="شماره موبایل" value={phone} onChange={setPhone} />
        ) : (
          <p className="text-sm text-muted-foreground">این اعلان برای هر کسی که اجازه داده باشد فرستاده می‌شود و در فهرست اعلان‌های داخل سایت هم می‌آید.</p>
        )}
        <Field label="عنوان اعلان" value={title} onChange={setTitle} />
        <label className="block space-y-1 text-sm">
          <span className="text-muted-foreground">متن اعلان</span>
          <Textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={3} />
        </label>
        <Field label="لینک بعد از لمس (اختیاری)" value={actionUrl} onChange={setActionUrl} />
        <Button
          type="button"
          disabled={send.isPending || !title.trim() || !message.trim()}
          onClick={() => send.mutate()}
        >
          ارسال
        </Button>
      </section>
    </div>
  );
};

const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="rounded-lg border bg-card p-4">
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className="mt-1 text-lg font-semibold">
      {typeof value === "number" ? value.toLocaleString("fa-IR") : value}
    </p>
  </div>
);

const Field = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) => (
  <label className="block space-y-1 text-sm">
    <span className="text-muted-foreground">{label}</span>
    <Input value={value} onChange={(event) => onChange(event.target.value)} />
  </label>
);
