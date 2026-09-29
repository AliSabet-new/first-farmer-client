"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { DropZone } from "@/components/drop-zone";
import { Image } from "@/components/app-image";
import { PersianDateTimePicker } from "@/components/persian-datetime-picker/persian-datetime-picker.view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { apiForm } from "@/lib/api-client";
import { adminApi } from "@/features/admin/api/admin.api";
import { compilePopupCss } from "@/features/home/components/landing-popup/compile-popup-css";
import { PopupHtmlPreview } from "@/features/home/components/landing-popup/popup-html.view";
import { sanitizePopupHtml } from "@/features/home/components/landing-popup/sanitize-popup-html";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

type PopupItem = {
  id: string;
  title?: string | null;
  imagePath?: string | null;
  html?: string | null;
  htmlCss?: string | null;
  linkUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
  delaySeconds?: number;
  visibleSeconds?: number;
  maxShows?: number;
  audience?: "public" | "authenticated" | null;
};

type PopupDraft = {
  title: string;
  html: string;
  linkUrl: string;
  sortOrder: string;
  delaySeconds: string;
  visibleSeconds: string;
  maxShows: string;
  startsAt: string;
  endsAt: string;
  audience: "public" | "authenticated";
};

const emptyDraft = (): PopupDraft => ({
  title: "",
  html: "",
  linkUrl: "",
  sortOrder: "0",
  delaySeconds: "1",
  visibleSeconds: "0",
  maxShows: "1",
  startsAt: "",
  endsAt: "",
  audience: "public",
});

const toIso = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
};

const draftFromItem = (item: PopupItem): PopupDraft => ({
  title: item.title ?? "",
  html: item.html ?? "",
  linkUrl: item.linkUrl ?? "",
  sortOrder: String(item.sortOrder ?? 0),
  delaySeconds: String(item.delaySeconds ?? 1),
  visibleSeconds: String(item.visibleSeconds ?? 0),
  maxShows: String(item.maxShows ?? 1),
  startsAt: toIso(item.startsAt),
  endsAt: toIso(item.endsAt),
  audience: item.audience === "authenticated" ? "authenticated" : "public",
});

export const AdminLandingPopups = () => {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<PopupDraft>(emptyDraft);
  const [file, setFile] = useState<File | null>(null);
  const [active, setActive] = useState(true);
  const [edits, setEdits] = useState<Record<string, PopupDraft>>({});

  const query = useQuery({
    queryKey: ["admin", "platform-settings", "landing-popups"],
    queryFn: async () => {
      const response = await adminApi.get<{ value?: { items?: PopupItem[] } }>("platform-settings/landing-popups");
      return response.data;
    },
  });

  const items = Array.isArray(query.data?.value?.items) ? query.data.value.items : [];

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin", "platform-settings", "landing-popups"] });
    await queryClient.invalidateQueries({ queryKey: ["landing", "popups"] });
  };

  const createMutation = useMutation({
    mutationFn: async () => {
      const markup = await markupPayload(draft.html);
      if (!file && !markup.html) throw new Error("تصویر یا HTML پاپ‌آپ الزامی است.");
      const formData = new FormData();
      if (file) formData.append("image", file);
      if (markup.html) {
        formData.append("html", markup.html);
        formData.append("htmlCss", markup.htmlCss ?? "");
      }
      if (draft.title.trim()) formData.append("title", draft.title.trim());
      if (draft.linkUrl.trim()) formData.append("linkUrl", draft.linkUrl.trim());
      formData.append("sortOrder", String(Number(draft.sortOrder) || 0));
      formData.append("delaySeconds", String(Number(draft.delaySeconds) || 0));
      formData.append("visibleSeconds", String(Number(draft.visibleSeconds) || 0));
      formData.append("maxShows", String(Math.max(1, Number(draft.maxShows) || 1)));
      formData.append("isActive", String(active));
      formData.append("audience", draft.audience);
      if (draft.startsAt) formData.append("startsAt", draft.startsAt);
      if (draft.endsAt) formData.append("endsAt", draft.endsAt);
      return apiForm.post("/admin/platform-settings/landing-popups", { body: formData });
    },
    onSuccess: async () => {
      toast.success("پاپ‌آپ صفحه اصلی اضافه شد.");
      setFile(null);
      setDraft(emptyDraft());
      setActive(true);
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message || "افزودن پاپ‌آپ انجام نشد"),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ itemId, body }: { itemId: string; body: Record<string, unknown> }) =>
      adminApi.patch(`platform-settings/landing-popups/${itemId}`, body),
    onSuccess: async () => {
      toast.success("پاپ‌آپ به‌روزرسانی شد.");
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message || "به‌روزرسانی پاپ‌آپ انجام نشد"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (itemId: string) => adminApi.remove("platform-settings/landing-popups", itemId),
    onSuccess: async () => {
      toast.success("پاپ‌آپ و تصویر آن حذف شد.");
      await refresh();
    },
  });

  const editOf = (item: PopupItem) => edits[item.id] ?? draftFromItem(item);

const markupPayload = async (html: string) => {
  const safe = sanitizePopupHtml(html);
  if (!safe) return { html: null, htmlCss: null };
  return { html: safe, htmlCss: await compilePopupCss(safe) };
};

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div>
        <h3 className="font-medium">پاپ‌آپ صفحه اصلی</h3>
        <p className="text-sm text-muted-foreground">
          تصویر یا HTML، لینک مقصد، زمان شروع و پایان، تأخیر نمایش، مدت ماندن، و تعداد دفعات نمایش برای هر دستگاه.
          کلاس‌های Tailwind مثل bg-primary و text-white داخل HTML کار می‌کنند. مخاطب می‌تواند همه کاربران یا فقط کاربران واردشده باشد.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          برای پیشنهاد دعوت، لینک را `/profile/invite` بگذارید. اگر حداکثر نمایش ۱ باشد، بعد از یک بار دیدن دیگر نشان داده نمی‌شود.
          مدت ماندن ۰ یعنی تا وقتی کاربر خودش ببندد.
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-[220px_1fr]">
        <DropZone value={file} onChange={setFile} label="تصویر پاپ‌آپ" accept="image/*" previewHeight="h-40" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label>عنوان</Label>
            <Input value={draft.title} onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))} placeholder="اختیاری" />
          </div>
          <div className="space-y-1">
            <Label>لینک مقصد</Label>
            <Input value={draft.linkUrl} onChange={(event) => setDraft((prev) => ({ ...prev, linkUrl: event.target.value }))} placeholder="/profile/invite" dir="ltr" />
          </div>
          <div className="space-y-1">
            <Label>تأخیر نمایش (ثانیه)</Label>
            <Input value={draft.delaySeconds} onChange={(event) => setDraft((prev) => ({ ...prev, delaySeconds: event.target.value }))} dir="ltr" />
          </div>
          <div className="space-y-1">
            <Label>مدت ماندن (ثانیه)</Label>
            <Input value={draft.visibleSeconds} onChange={(event) => setDraft((prev) => ({ ...prev, visibleSeconds: event.target.value }))} dir="ltr" />
          </div>
          <div className="space-y-1">
            <Label>حداکثر دفعات برای هر کاربر</Label>
            <Input value={draft.maxShows} onChange={(event) => setDraft((prev) => ({ ...prev, maxShows: event.target.value }))} dir="ltr" />
          </div>
          <div className="space-y-1">
            <Label>ترتیب</Label>
            <Input value={draft.sortOrder} onChange={(event) => setDraft((prev) => ({ ...prev, sortOrder: event.target.value }))} dir="ltr" />
          </div>
          <div className="space-y-1">
            <Label>مخاطب</Label>
            <select
              value={draft.audience}
              onChange={(event) =>
                setDraft((prev) => ({
                  ...prev,
                  audience: event.target.value === "authenticated" ? "authenticated" : "public",
                }))
              }
              className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
            >
              <option value="public">همه کاربران</option>
              <option value="authenticated">فقط کاربران واردشده</option>
            </select>
          </div>
          <PersianDateTimePicker label="شروع نمایش" value={draft.startsAt || null} onChange={(iso) => setDraft((prev) => ({ ...prev, startsAt: iso }))} onClear={() => setDraft((prev) => ({ ...prev, startsAt: "" }))} />
          <PersianDateTimePicker label="پایان نمایش" value={draft.endsAt || null} onChange={(iso) => setDraft((prev) => ({ ...prev, endsAt: iso }))} onClear={() => setDraft((prev) => ({ ...prev, endsAt: "" }))} />
        </div>
      </div>

      <div className="space-y-2">
        <Label>HTML</Label>
        <Textarea
          value={draft.html}
          onChange={(event) => setDraft((prev) => ({ ...prev, html: event.target.value }))}
          dir="ltr"
          className="min-h-28 font-mono text-xs"
          placeholder={'<div class="rounded-2xl bg-primary p-6 text-center text-white">\n  <p class="text-lg font-bold">هدیه دعوت</p>\n</div>'}
        />
        <p className="text-[11px] text-muted-foreground">
          اسکریپت اجرا نمی‌شود. برای دعوت، لینک را `/profile/invite` بگذارید یا خودتان یک تگ a بسازید.
        </p>
        <PopupHtmlPreview html={draft.html} />
      </div>

      <div className="flex items-center gap-3">
        <Switch checked={active} onCheckedChange={setActive} />
        <span className="text-sm">فعال باشد</span>
        <Button type="button" onClick={() => createMutation.mutate()} disabled={createMutation.isPending || (!file && !draft.html.trim())}>
          افزودن پاپ‌آپ
        </Button>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">پاپ‌آپی ثبت نشده است.</p>
        ) : (
          items.map((item) => {
            const edit = editOf(item);
            const image = resolveStorageUrl(String(item.imagePath ?? "")) ?? "";
            return (
              <div key={item.id} className="space-y-3 rounded-lg border p-3">
                <div className="flex flex-wrap gap-3">
                  {image ? (
                    <div className="relative h-28 w-24 overflow-hidden rounded border">
                      <Image src={image} alt={item.title || "popup"} fill unoptimized className="object-contain" />
                    </div>
                  ) : null}
                  <div className="grid min-w-64 flex-1 gap-2 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-xs">عنوان</Label>
                      <Input value={edit.title} onChange={(event) => setEdits((prev) => ({ ...prev, [item.id]: { ...edit, title: event.target.value } }))} placeholder="عنوان" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">لینک مقصد</Label>
                      <Input value={edit.linkUrl} onChange={(event) => setEdits((prev) => ({ ...prev, [item.id]: { ...edit, linkUrl: event.target.value } }))} placeholder="/profile/invite" dir="ltr" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">تأخیر نمایش (ثانیه)</Label>
                      <Input value={edit.delaySeconds} onChange={(event) => setEdits((prev) => ({ ...prev, [item.id]: { ...edit, delaySeconds: event.target.value } }))} dir="ltr" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">مدت ماندن (ثانیه)</Label>
                      <Input value={edit.visibleSeconds} onChange={(event) => setEdits((prev) => ({ ...prev, [item.id]: { ...edit, visibleSeconds: event.target.value } }))} dir="ltr" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">حداکثر دفعات</Label>
                      <Input value={edit.maxShows} onChange={(event) => setEdits((prev) => ({ ...prev, [item.id]: { ...edit, maxShows: event.target.value } }))} dir="ltr" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">ترتیب</Label>
                      <Input value={edit.sortOrder} onChange={(event) => setEdits((prev) => ({ ...prev, [item.id]: { ...edit, sortOrder: event.target.value } }))} dir="ltr" />
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <Label className="text-xs">مخاطب</Label>
                      <select
                        value={edit.audience}
                        onChange={(event) =>
                          setEdits((prev) => ({
                            ...prev,
                            [item.id]: {
                              ...edit,
                              audience: event.target.value === "authenticated" ? "authenticated" : "public",
                            },
                          }))
                        }
                        className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                      >
                        <option value="public">همه کاربران</option>
                        <option value="authenticated">فقط کاربران واردشده</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <PersianDateTimePicker
                    label="شروع"
                    value={edit.startsAt || null}
                    onChange={(iso) => setEdits((prev) => ({ ...prev, [item.id]: { ...edit, startsAt: iso } }))}
                    onClear={() => setEdits((prev) => ({ ...prev, [item.id]: { ...edit, startsAt: "" } }))}
                  />
                  <PersianDateTimePicker
                    label="پایان"
                    value={edit.endsAt || null}
                    onChange={(iso) => setEdits((prev) => ({ ...prev, [item.id]: { ...edit, endsAt: iso } }))}
                    onClear={() => setEdits((prev) => ({ ...prev, [item.id]: { ...edit, endsAt: "" } }))}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">HTML</Label>
                  <Textarea
                    value={edit.html}
                    onChange={(event) => setEdits((prev) => ({ ...prev, [item.id]: { ...edit, html: event.target.value } }))}
                    dir="ltr"
                    className="min-h-24 font-mono text-xs"
                    placeholder="<div class=&quot;bg-primary p-4 text-white&quot;>متن</div>"
                  />
                  <PopupHtmlPreview html={edit.html} css={item.htmlCss ?? ""} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={updateMutation.isPending}
                    onClick={async () => {
                      if (!item.imagePath && !edit.html.trim()) {
                        toast.error("تصویر یا HTML پاپ‌آپ الزامی است.");
                        return;
                      }
                      let markup: { html: string | null; htmlCss: string | null };
                      try {
                        markup = await markupPayload(edit.html);
                      } catch (error) {
                        toast.error(error instanceof Error ? error.message : "ساخت استایل انجام نشد");
                        return;
                      }
                      updateMutation.mutate({
                        itemId: item.id,
                        body: {
                          title: edit.title.trim() || null,
                          html: markup.html,
                          htmlCss: markup.htmlCss,
                          linkUrl: edit.linkUrl.trim() || null,
                          sortOrder: Number(edit.sortOrder) || 0,
                          delaySeconds: Number(edit.delaySeconds) || 0,
                          visibleSeconds: Number(edit.visibleSeconds) || 0,
                          maxShows: Math.max(1, Number(edit.maxShows) || 1),
                          audience: edit.audience,
                          startsAt: edit.startsAt || null,
                          endsAt: edit.endsAt || null,
                        },
                      });
                    }}
                  >
                    ذخیره
                  </Button>
                  <Switch
                    checked={Boolean(item.isActive)}
                    disabled={updateMutation.isPending}
                    onCheckedChange={(next) => updateMutation.mutate({ itemId: item.id, body: { isActive: next } })}
                  />
                  <span className="text-sm">{item.isActive ? "فعال" : "غیرفعال"}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      if (!window.confirm("پاپ‌آپ و فایل تصویر حذف شود؟")) return;
                      deleteMutation.mutate(item.id);
                    }}
                  >
                    حذف
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
