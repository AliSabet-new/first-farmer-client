"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";

import { BottomActionSheet } from "@/components/bottom-action-sheet";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import { LogoImagePicker } from "@/features/businesses/components/logo-image-picker.view";
import {
  useCreateServiceRate,
  useDeleteServiceRate,
  useUpdateServiceRate,
} from "@/features/service-providers/api/use-service-manage.api";
import { useMyServiceRates } from "@/features/service-providers/api/use-service-providers.api";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  PROFILE_SERVICE_PATH,
  SERVICE_PROVIDERS_HUB_PATH,
  serviceManagePath,
} from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_PRICING_BASIS_LABELS,
  type ServiceOffering,
  type ServicePricingBasis,
} from "@/features/service-providers/types";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { cn } from "@/lib/utils";

const PRICING_OPTIONS = Object.keys(
  SERVICE_PRICING_BASIS_LABELS,
) as ServicePricingBasis[];

type FormState = {
  id?: number;
  category: ServiceCategoryPhase0;
  title: string;
  description: string;
  priceRate: string;
  pricingBasis: ServicePricingBasis;
  isAvailable: boolean;
  cover: File | null;
  existingCoverUrl: string | null;
};

const emptyForm = (category: ServiceCategoryPhase0): FormState => ({
  category,
  title: "",
  description: "",
  priceRate: "",
  pricingBasis: "PER_HECTARE",
  isAvailable: true,
  cover: null,
  existingCoverUrl: null,
});

export const ServiceRatesManagePageView = () => {
  const searchParams = useSearchParams();
  const categoryFromQuery = isServiceCategoryPhase0(
    searchParams.get("category") ?? "",
  )
    ? (searchParams.get("category") as ServiceCategoryPhase0)
    : null;
  const goBack = useNavigateBack(
    categoryFromQuery
      ? serviceManagePath(categoryFromQuery)
      : PROFILE_SERVICE_PATH,
  );
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const { data: hub, isLoading: hubLoading } = useMyBusinessHub(isAuthenticated);
  const service = hub?.service ?? null;
  const serviceActive = service?.status === "ACTIVE";

  const allowedCategories = useMemo(() => {
    const cats = (service?.categories ?? []).filter(isServiceCategoryPhase0);
    if (categoryFromQuery && cats.includes(categoryFromQuery)) {
      return [categoryFromQuery];
    }
    return cats.length > 0 ? cats : (["DRONE"] as ServiceCategoryPhase0[]);
  }, [service?.categories, categoryFromQuery]);

  const ratesQuery = useMyServiceRates(isAuthenticated && serviceActive);
  const createMutation = useCreateServiceRate();
  const updateMutation = useUpdateServiceRate();
  const deleteMutation = useDeleteServiceRate();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState<FormState>(() =>
    emptyForm(categoryFromQuery ?? "DRONE"),
  );

  useEffect(() => {
    if (profileLoading) return;
    if (isAuthenticated) return;
    window.location.replace(
      withReturnQuery("/auth/signin", "/me/service/rates"),
    );
  }, [isAuthenticated, profileLoading]);

  useEffect(() => {
    if (allowedCategories[0]) {
      setForm((prev) =>
        allowedCategories.includes(prev.category)
          ? prev
          : emptyForm(allowedCategories[0]),
      );
    }
  }, [allowedCategories]);

  const rates = (ratesQuery.data ?? []).filter((item) =>
    categoryFromQuery ? item.category === categoryFromQuery : true,
  );
  const busy =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  const openCreate = () => {
    setForm(emptyForm(allowedCategories[0] ?? "DRONE"));
    setSheetOpen(true);
  };

  const openEdit = (item: ServiceOffering) => {
    setForm({
      id: item.id,
      category: isServiceCategoryPhase0(item.category)
        ? item.category
        : allowedCategories[0] ?? "DRONE",
      title: item.title,
      description: item.description?.trim() ?? "",
      priceRate:
        item.priceRate != null && item.priceRate !== ""
          ? String(item.priceRate)
          : "",
      pricingBasis:
        (item.pricingBasis as ServicePricingBasis) in SERVICE_PRICING_BASIS_LABELS
          ? (item.pricingBasis as ServicePricingBasis)
          : "PER_HECTARE",
      isAvailable: item.isAvailable !== false,
      cover: null,
      existingCoverUrl:
        resolveStorageUrl(item.coverUrl ?? item.coverPath ?? null) ?? null,
    });
    setSheetOpen(true);
  };

  const submitForm = async () => {
    if (!form.title.trim()) return;
    const priceNum = form.priceRate.trim() ? Number(form.priceRate) : null;
    const payload = {
      category: form.category,
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      priceRate: Number.isFinite(priceNum as number) ? priceNum : null,
      pricingBasis: form.pricingBasis,
      isAvailable: form.isAvailable,
      status: form.isAvailable ? ("ACTIVE" as const) : ("INACTIVE" as const),
      cover: form.cover,
    };

    if (form.id) {
      await updateMutation.mutateAsync({ id: form.id, ...payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    setSheetOpen(false);
  };

  if (profileLoading || !isAuthenticated || hubLoading) {
    return (
      <div className="mx-auto max-w-md space-y-3 p-4" dir="rtl">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
    );
  }

  if (!serviceActive) {
    return (
      <div
        className={cn(
          "mx-auto min-h-dvh w-full max-w-md bg-muted/20",
          MOBILE_FIXED_HEADER_PT,
        )}
        dir="rtl"
      >
        <MobileFixedPageHeader title="نرخ‌نامه" onBack={goBack} />
        <div className="px-4 py-8 text-center">
          <p className="text-[13px] font-medium">پروفایل خدمات‌دهنده فعال نیست</p>
          <Button asChild className="mt-5 rounded-xl">
            <Link href={SERVICE_PROVIDERS_HUB_PATH}>خدمات‌دهندگان</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "mx-auto min-h-dvh w-full max-w-md bg-muted/20 pb-10",
        MOBILE_FIXED_HEADER_PT,
      )}
      dir="rtl"
    >
      <MobileFixedPageHeader
        title={
          categoryFromQuery
            ? `نرخ‌نامه ${SERVICE_CATEGORY_CONFIG[categoryFromQuery].shortLabelFa}`
            : "نرخ‌نامه"
        }
        onBack={goBack}
        right={
          <Button
            type="button"
            size="sm"
            className="rounded-full"
            onClick={openCreate}
          >
            <Plus className="size-4" />
            جدید
          </Button>
        }
      />

      <div className="space-y-3 px-4 py-4">
        <p className="rounded-2xl border border-border/60 bg-card px-3.5 py-3 text-[12px] leading-6 text-muted-foreground">
          نرخ‌نامه اختیاری است — بدون آن هم در فهرست خدمات‌دهندگان هستید. اینجا
          قیمت‌های آماده برای صفحه عمومی را مدیریت کنید.
        </p>

        {ratesQuery.isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))
        ) : rates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/70 bg-card px-5 py-10 text-center">
            <p className="text-[13px] font-medium">هنوز نرخی در نرخ‌نامه نیست</p>
            <Button className="mt-4 rounded-xl" onClick={openCreate}>
              <Plus className="size-4" />
              افزودن نرخ
            </Button>
          </div>
        ) : (
          rates.map((item) => {
            const catConfig = isServiceCategoryPhase0(item.category)
              ? SERVICE_CATEGORY_CONFIG[item.category]
              : null;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-border/70 bg-card p-3.5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-bold">{item.title}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {catConfig?.shortLabelFa ?? item.category}
                      {" · "}
                      {formatPrice(item.priceRate)}
                      {item.pricingBasis
                        ? ` / ${SERVICE_PRICING_BASIS_LABELS[item.pricingBasis as ServicePricingBasis] ?? item.pricingBasis}`
                        : ""}
                    </p>
                    {item.description ? (
                      <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      item.isAvailable !== false
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-700",
                    )}
                  >
                    {item.isAvailable !== false ? "فعال" : "غیرفعال"}
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-xl"
                    onClick={() => openEdit(item)}
                  >
                    <Pencil className="size-3.5" />
                    ویرایش
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="rounded-xl text-rose-600"
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm("این نرخ حذف شود؟")) {
                        void deleteMutation.mutateAsync(item.id);
                      }
                    }}
                  >
                    <Trash2 className="size-3.5" />
                    حذف
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <BottomActionSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title={form.id ? "ویرایش نرخ" : "ثبت نرخ جدید"}
        description="عنوان، دسته و قیمت را برای نرخ‌نامه مشخص کنید"
        showCloseButton
      >
        <div className="space-y-4 pb-2">
          <div className="space-y-1.5">
            <Label htmlFor="rate-title">عنوان</Label>
            <Input
              id="rate-title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="مثلاً سم‌پاشی با پهپاد"
              className="rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rate-category">دسته</Label>
            <select
              id="rate-category"
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  category: e.target.value as ServiceCategoryPhase0,
                }))
              }
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              {allowedCategories.map((id) => (
                <option key={id} value={id}>
                  {SERVICE_CATEGORY_CONFIG[id].labelFa}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="rate-price">قیمت (تومان)</Label>
              <Input
                id="rate-price"
                inputMode="numeric"
                value={form.priceRate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, priceRate: e.target.value }))
                }
                placeholder="اختیاری"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rate-basis">مبنای قیمت</Label>
              <select
                id="rate-basis"
                value={form.pricingBasis}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    pricingBasis: e.target.value as ServicePricingBasis,
                  }))
                }
                className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                {PRICING_OPTIONS.map((basis) => (
                  <option key={basis} value={basis}>
                    {SERVICE_PRICING_BASIS_LABELS[basis]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rate-desc">توضیح</Label>
            <Textarea
              id="rate-desc"
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="اختیاری"
              className="rounded-xl"
            />
          </div>

          <LogoImagePicker
            value={form.cover}
            existingUrl={form.existingCoverUrl}
            onChange={(file) => setForm((f) => ({ ...f, cover: file }))}
            onClearExisting={() =>
              setForm((f) => ({ ...f, existingCoverUrl: null }))
            }
            disabled={busy}
            label="تصویر نرخ (اختیاری)"
            hint="حداکثر ۸ مگابایت"
          />

          <div className="flex items-center justify-between rounded-xl border border-border/70 px-3 py-2.5">
            <Label htmlFor="rate-available">آماده ارائه</Label>
            <Switch
              id="rate-available"
              checked={form.isAvailable}
              onCheckedChange={(checked) =>
                setForm((f) => ({ ...f, isAvailable: checked }))
              }
            />
          </div>

          <Button
            type="button"
            className="h-11 w-full rounded-xl"
            disabled={busy || !form.title.trim()}
            onClick={() => void submitForm()}
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : null}
            {form.id ? "ذخیره تغییرات" : "ثبت نرخ"}
          </Button>
        </div>
      </BottomActionSheet>
    </div>
  );
};

/** @deprecated Prefer ServiceRatesManagePageView */
export const ServiceOfferingsManagePageView = ServiceRatesManagePageView;
