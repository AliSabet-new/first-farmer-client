"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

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
import { useMyBusinessHub } from "@/features/businesses/api/use-my-business.api";
import { formatPrice } from "@/features/businesses/utils/marketplace-labels.utils";
import {
  useCreateServiceOffering,
  useDeleteServiceOffering,
  useUpdateServiceOffering,
} from "@/features/service-providers/api/use-service-manage.api";
import { useMyServiceOfferings } from "@/features/service-providers/api/use-service-providers.api";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";
import {
  SERVICE_PROVIDERS_HUB_PATH,
  serviceManagePresencePath,
  serviceManageRequestsPath,
} from "@/features/service-providers/service-providers.routes";
import {
  SERVICE_PRICING_BASIS_LABELS,
  type ServiceOffering,
  type ServicePricingBasis,
} from "@/features/service-providers/types";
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
  priceRate: string;
  pricingBasis: ServicePricingBasis;
  isAvailable: boolean;
};

const emptyForm = (category: ServiceCategoryPhase0): FormState => ({
  category,
  title: "",
  priceRate: "",
  pricingBasis: "PER_HECTARE",
  isAvailable: true,
});

export const ServiceOfferingsManagePageView = () => {
  const goBack = useNavigateBack("/profile/business");
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const { data: hub, isLoading: hubLoading } = useMyBusinessHub(isAuthenticated);
  const service = hub?.service ?? null;
  const serviceActive = service?.status === "ACTIVE";

  const allowedCategories = useMemo(() => {
    const cats = (service?.categories ?? []).filter(isServiceCategoryPhase0);
    return cats.length > 0 ? cats : (["DRONE"] as ServiceCategoryPhase0[]);
  }, [service?.categories]);

  const offeringsQuery = useMyServiceOfferings(isAuthenticated && serviceActive);
  const createMutation = useCreateServiceOffering();
  const updateMutation = useUpdateServiceOffering();
  const deleteMutation = useDeleteServiceOffering();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState<FormState>(() => emptyForm("DRONE"));

  useEffect(() => {
    if (profileLoading) return;
    if (isAuthenticated) return;
    window.location.replace(
      withReturnQuery("/auth/signin", "/profile/business"),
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

  const offerings = offeringsQuery.data ?? [];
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
      priceRate:
        item.priceRate != null && item.priceRate !== ""
          ? String(item.priceRate)
          : "",
      pricingBasis:
        (item.pricingBasis as ServicePricingBasis) in SERVICE_PRICING_BASIS_LABELS
          ? (item.pricingBasis as ServicePricingBasis)
          : "PER_HECTARE",
      isAvailable: item.isAvailable !== false,
    });
    setSheetOpen(true);
  };

  const submitForm = async () => {
    if (!form.title.trim()) return;
    const priceNum = form.priceRate.trim()
      ? Number(form.priceRate)
      : null;
    const payload = {
      category: form.category,
      title: form.title.trim(),
      priceRate: Number.isFinite(priceNum) ? priceNum : null,
      pricingBasis: form.pricingBasis,
      isAvailable: form.isAvailable,
      status: form.isAvailable ? ("ACTIVE" as const) : ("INACTIVE" as const),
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
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
    );
  }

  if (!serviceActive) {
    return (
      <div
        className={cn("mx-auto min-h-dvh w-full max-w-md bg-muted/20", MOBILE_FIXED_HEADER_PT)}
        dir="rtl"
      >
        <MobileFixedPageHeader title="مدیریت خدمات" onBack={goBack} />
        <div className="px-4 py-8 text-center">
          <p className="text-[13px] font-medium">پروفایل خدمات‌دهنده فعال نیست</p>
          <p className="mt-2 text-[12px] leading-6 text-muted-foreground">
            پس از تأیید ثبت‌نام خدمات‌دهنده می‌توانید خدمات خود را مدیریت کنید.
          </p>
          <Button asChild className="mt-5 rounded-xl">
            <Link href={SERVICE_PROVIDERS_HUB_PATH}>خدمات‌دهندگان</Link>
          </Button>
        </div>
      </div>
    );
  }

  const hasLiveCategory = allowedCategories.some(
    (id) => SERVICE_CATEGORY_CONFIG[id].supportsLivePresence,
  );

  return (
    <div
      className={cn("mx-auto min-h-dvh w-full max-w-md bg-muted/20 pb-10", MOBILE_FIXED_HEADER_PT)}
      dir="rtl"
    >
      <MobileFixedPageHeader
        title="خدمات من"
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
        {hasLiveCategory && service?.businessId ? (
          <Link
            href={serviceManagePresencePath(service.businessId)}
            className="block rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-[12px] font-semibold text-emerald-800"
          >
            مدیریت حضور روی نقشه ←
          </Link>
        ) : null}

        <Link
          href={serviceManageRequestsPath()}
          className="block rounded-2xl border border-border/70 bg-card px-4 py-3 text-[12px] font-semibold text-foreground shadow-sm"
        >
          درخواست‌های ورودی ←
        </Link>

        {offeringsQuery.isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))
        ) : offerings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/70 bg-card px-5 py-10 text-center">
            <p className="text-[13px] font-medium">هنوز خدمتی ثبت نکرده‌اید</p>
            <Button className="mt-4 rounded-xl" onClick={openCreate}>
              <Plus className="size-4" />
              ثبت خدمت
            </Button>
          </div>
        ) : (
          offerings.map((item) => {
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
                      if (window.confirm("این خدمت حذف شود؟")) {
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
        title={form.id ? "ویرایش خدمت" : "ثبت خدمت جدید"}
        description="عنوان، قیمت و دسته را مشخص کنید"
        showCloseButton
      >
        <div className="space-y-4 pb-2">
          <div className="space-y-1.5">
            <Label htmlFor="svc-title">عنوان</Label>
            <Input
              id="svc-title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="مثلاً سم‌پاشی با پهپاد"
              className="rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="svc-category">دسته</Label>
            <select
              id="svc-category"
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
              <Label htmlFor="svc-price">قیمت (تومان)</Label>
              <Input
                id="svc-price"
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
              <Label htmlFor="svc-basis">مبنای قیمت</Label>
              <select
                id="svc-basis"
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

          <div className="flex items-center justify-between rounded-xl border border-border/70 px-3 py-2.5">
            <Label htmlFor="svc-available">آماده ارائه خدمت</Label>
            <Switch
              id="svc-available"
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
            {form.id ? "ذخیره تغییرات" : "ثبت خدمت"}
          </Button>
        </div>
      </BottomActionSheet>
    </div>
  );
};
