"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { adminApi } from "@/features/admin/api/admin.api";
import { AdminAddButton } from "@/features/admin/components/admin-add-button";
import { AdminDetailSheet } from "@/features/admin/components/admin-detail-sheet";
import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { ConfirmDeleteDialog } from "@/features/admin/components/confirm-delete-dialog";
import { useAdminUrlSheet } from "@/features/admin/components/use-admin-url-sheet";
import {
  PROMOTION_STYLE_BADGE_CLASS_PRESETS,
  PROMOTION_STYLE_BADGE_ICON_MAP,
  PROMOTION_STYLE_BADGE_ICON_OPTIONS,
  mapPromotionStyleBadgeRecord,
  slugifyPromotionStyleBadge,
  type PromotionStyleBadgeOption,
} from "@/features/special-sales/promotion-style-badge";
import {
  promotionStyleBadgesQueryKey,
  type PromotionStyleBadgeRecord,
} from "@/features/special-sales/api/use-promotion-style-badges.api";
import { cn } from "@/lib/utils";

type BadgeFormState = {
  label: string;
  slug: string;
  iconKey: string;
  className: string;
  sortOrder: string;
  isActive: boolean;
};

const QUERY_KEY = ["admin", "promotion-style-badges"] as const;

const emptyForm = (): BadgeFormState => ({
  label: "",
  slug: "",
  iconKey: "Star",
  className: PROMOTION_STYLE_BADGE_CLASS_PRESETS[0].className,
  sortOrder: "0",
  isActive: true,
});

const toSlug = (label: string, slugInput = "") => {
  const manual = slugInput.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "");
  if (manual) return manual;
  return slugifyPromotionStyleBadge(label);
};

export const AdminPromotionStyleBadgesPage = () => {
  const queryClient = useQueryClient();
  const { mode, recordId, openCreate, openEdit, close } = useAdminUrlSheet();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<BadgeFormState>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState("");

  const listQuery = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await adminApi.get<PromotionStyleBadgeRecord[]>("promotion-style-badges");
      return response.data ?? [];
    },
  });

  const detailQuery = useQuery({
    queryKey: [...QUERY_KEY, "detail", recordId],
    enabled: mode === "edit" && recordId != null,
    queryFn: async () => {
      const response = await adminApi.one<PromotionStyleBadgeRecord>("promotion-style-badges", recordId!);
      return response.data;
    },
  });

  const badges = listQuery.data ?? [];

  useEffect(() => {
    if (mode === "create") {
      setForm(emptyForm());
      setSlugTouched(false);
      return;
    }

    if (!detailQuery.data) return;

    setForm({
      label: detailQuery.data.label,
      slug: detailQuery.data.slug,
      iconKey: detailQuery.data.iconKey,
      className: detailQuery.data.className,
      sortOrder: String(detailQuery.data.sortOrder ?? 0),
      isActive: detailQuery.data.isActive,
    });
    setSlugTouched(true);
  }, [detailQuery.data, mode]);

  useEffect(() => {
    if (mode !== "create" || slugTouched || !form.label.trim()) return;
    setForm((current) => ({ ...current, slug: toSlug(form.label) }));
  }, [form.label, mode, slugTouched]);

  const resolvedSlug = useMemo(
    () => toSlug(form.label, form.slug),
    [form.label, form.slug],
  );

  const previewOption = useMemo<PromotionStyleBadgeOption | null>(() => {
    if (!form.label.trim()) return null;
    return {
      value: form.slug.trim() || "PREVIEW",
      label: form.label.trim(),
      iconKey: form.iconKey,
      icon: PROMOTION_STYLE_BADGE_ICON_MAP[form.iconKey] ?? PROMOTION_STYLE_BADGE_ICON_MAP.Star,
      className: form.className,
    };
  }, [form]);

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    await queryClient.invalidateQueries({ queryKey: promotionStyleBadgesQueryKey(true) });
    await queryClient.invalidateQueries({ queryKey: promotionStyleBadgesQueryKey(false) });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const body = {
        label: form.label.trim(),
        slug: resolvedSlug,
        iconKey: form.iconKey,
        className: form.className,
        sortOrder: Number(form.sortOrder || 0),
        isActive: form.isActive,
      };

      if (mode === "create") {
        return adminApi.create<PromotionStyleBadgeRecord, typeof body>("promotion-style-badges", body);
      }

      return adminApi.update<PromotionStyleBadgeRecord, typeof body>(
        "promotion-style-badges",
        recordId!,
        body,
      );
    },
    onSuccess: async () => {
      toast.success(mode === "create" ? "برچسب ایجاد شد" : "برچسب ذخیره شد");
      setFormError("");
      close();
      await invalidate();
    },
    onError: (error: Error) => {
      setFormError(error.message);
      toast.error(error.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => adminApi.remove("promotion-style-badges", id),
    onSuccess: async () => {
      toast.success("برچسب حذف شد");
      setDeleteId(null);
      await invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const formContent = (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="badge-label">عنوان نمایشی</Label>
        <Input
          id="badge-label"
          value={form.label}
          onChange={(event) => setForm((current) => ({ ...current, label: event.target.value }))}
          placeholder="مثلاً فرصت ویژه امروز"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="badge-slug">اسلاگ (انگلیسی)</Label>
        <Input
          id="badge-slug"
          dir="ltr"
          value={form.slug}
          onChange={(event) => {
            setSlugTouched(true);
            setForm((current) => ({
              ...current,
              slug: event.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, ""),
            }));
          }}
          placeholder="TODAY_SPECIAL"
        />
        <p className="text-[11px] text-muted-foreground">
          برای عنوان فارسی، اسلاگ به‌صورت خودکار ساخته می‌شود:{" "}
          <span dir="ltr" className="font-mono text-foreground">
            {resolvedSlug}
          </span>
        </p>
      </div>

      <div className="space-y-2">
        <Label>آیکون</Label>
        <div className="grid grid-cols-5 gap-2">
          {PROMOTION_STYLE_BADGE_ICON_OPTIONS.map((iconKey) => {
            const Icon = PROMOTION_STYLE_BADGE_ICON_MAP[iconKey];
            const active = form.iconKey === iconKey;
            return (
              <button
                key={iconKey}
                type="button"
                onClick={() => setForm((current) => ({ ...current, iconKey }))}
                className={cn(
                  "flex h-10 items-center justify-center rounded-lg border transition",
                  active ? "border-primary bg-primary/10 text-primary" : "border-border",
                )}
                aria-label={iconKey}
              >
                <Icon className="size-4" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <Label>رنگ پس‌زمینه</Label>
        <div className="grid grid-cols-2 gap-2">
          {PROMOTION_STYLE_BADGE_CLASS_PRESETS.map((preset) => {
            const active = form.className === preset.className;
            return (
              <button
                key={preset.className}
                type="button"
                onClick={() => setForm((current) => ({ ...current, className: preset.className }))}
                className={cn(
                  "rounded-lg border px-3 py-2 text-xs font-semibold transition",
                  active ? "border-primary ring-1 ring-primary/20" : "border-border",
                  preset.className,
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="badge-sort">ترتیب نمایش</Label>
        <Input
          id="badge-sort"
          type="number"
          min={0}
          value={form.sortOrder}
          onChange={(event) => setForm((current) => ({ ...current, sortOrder: event.target.value }))}
        />
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
        <div>
          <p className="text-sm font-medium">فعال</p>
          <p className="text-xs text-muted-foreground">فقط برچسب‌های فعال برای کاربران نمایش داده می‌شوند.</p>
        </div>
        <Switch
          checked={form.isActive}
          onCheckedChange={(checked) => setForm((current) => ({ ...current, isActive: checked }))}
        />
      </div>

      {previewOption ? (
        <div className="rounded-lg border border-dashed border-border p-3">
          <p className="mb-2 text-xs text-muted-foreground">پیش‌نمایش روی کارت</p>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
              previewOption.className,
            )}
          >
            <previewOption.icon size={12} />
            {previewOption.label}
          </span>
        </div>
      ) : null}

      {formError ? <p className="text-sm text-red-500">{formError}</p> : null}

      <Button
        type="button"
        className="w-full"
        disabled={saveMutation.isPending || !form.label.trim()}
        onClick={() => saveMutation.mutate()}
      >
        {saveMutation.isPending ? "در حال ذخیره..." : mode === "create" ? "ایجاد برچسب" : "ذخیره تغییرات"}
      </Button>
    </div>
  );

  return (
    <section className="space-y-4" dir="rtl">
      <AdminPageHeader
        title="برچسب‌های فروش ویژه"
        description="برچسب‌هایی که کاربران هنگام خرید فروش ویژه برای محصول یا آگهی انتخاب می‌کنند."
        action={<AdminAddButton label="برچسب جدید" onClick={openCreate} />}
      />

      {listQuery.isLoading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : badges.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <p className="text-sm text-muted-foreground">هنوز برچسبی تعریف نشده است.</p>
          <Button type="button" className="mt-4" onClick={openCreate}>
            <Plus className="size-4" />
            ایجاد اولین برچسب
          </Button>
        </div>
      ) : (
        <div className="grid gap-3">
          {badges.map((badge) => {
            const option = mapPromotionStyleBadgeRecord(badge);
            const Icon = option.icon;
            return (
              <div
                key={badge.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
                        option.className,
                      )}
                    >
                      <Icon size={12} className={cn(badge.slug === "FEATURED" && "fill-current")} />
                      {badge.label}
                    </span>
                    {!badge.isActive ? (
                      <span className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                        غیرفعال
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    اسلاگ: <span dir="ltr">{badge.slug}</span> · ترتیب:{" "}
                    {Number(badge.sortOrder).toLocaleString("fa-IR")}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => openEdit(badge.id)}>
                    ویرایش
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="text-rose-600 hover:text-rose-700"
                    disabled={deleteMutation.isPending}
                    onClick={() => setDeleteId(badge.id)}
                  >
                    <Trash2 className="size-4" />
                    حذف
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AdminDetailSheet
        title={mode === "create" ? "برچسب فروش ویژه جدید" : "ویرایش برچسب فروش ویژه"}
        description="عنوان، آیکون و رنگ برچسب روی کارت فروش ویژه را تنظیم کنید."
        isLoading={mode === "edit" && detailQuery.isLoading}
      >
        {mode === "create" || detailQuery.data ? formContent : null}
      </AdminDetailSheet>

      <ConfirmDeleteDialog
        open={deleteId != null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteId != null) deleteMutation.mutate(deleteId);
        }}
      />
    </section>
  );
};
