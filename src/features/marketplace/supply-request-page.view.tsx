"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronRight, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import type { MarketplaceRequest } from "@/features/businesses/types";
import {
  MARKETPLACE_DELIVERY_MODE_LABELS,
  PRICE_UNIT_LABELS,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { useCreateMarketplaceRequest } from "@/features/marketplace/api/use-marketplace.api";
import {
  SupplyRequestFormFields,
  useSupplyRequestFormExtras,
} from "@/features/marketplace/components/supply-request-form-fields.view";
import {
  buildSupplyRequestPayload,
  canSubmitSupplyRequest,
  createSupplyRequestDefaultValues,
  type SupplyRequestFormValues,
} from "@/features/marketplace/components/supply-request-form.shared";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { cn } from "@/lib/utils";

const SIGNIN_BACKLINK = "/suppliers/request";

export const SupplyRequestPageView = () => {
  const router = useRouter();
  const isAuthenticated = useIsAuthenticated();
  const { isLoading: profileLoading } = useProfile();
  const createRequest = useCreateMarketplaceRequest();
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();
  const {
    referenceImage,
    setReferenceImage,
    customActiveDays,
    setCustomActiveDays,
    customActiveDaysInput,
    setCustomActiveDaysInput,
    resetExtras,
  } = useSupplyRequestFormExtras();

  const [locationOpen, setLocationOpen] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<MarketplaceRequest | null>(null);
  const redirectedToSignInRef = useRef(false);

  const backToSuppliers = () => {
    router.replace("/suppliers");
  };

  const form = useForm<SupplyRequestFormValues>({
    defaultValues: createSupplyRequestDefaultValues(),
    mode: "onChange",
  });

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId || null);

  const provinceLabel = provinces.find((p) => p.id === provinceId)?.name;
  const cityLabel = cities.find((c) => c.id === cityId)?.name;
  const locationLabel =
    provinceLabel && cityLabel ? `${provinceLabel}، ${cityLabel}` : provinceLabel;

  const canSubmit = canSubmitSupplyRequest(form, {
    customActiveDays,
    customActiveDaysInput,
    isPending: createRequest.isPending,
  });

  useEffect(() => {
    if (profileLoading) return;
    if (!isAuthenticated && !redirectedToSignInRef.current) {
      redirectedToSignInRef.current = true;
      window.location.replace(
        `/auth/signin?backlink=${encodeURIComponent(SIGNIN_BACKLINK)}`,
      );
    }
  }, [isAuthenticated, profileLoading]);

  const onSubmit = form.handleSubmit((values) => {
    if (!isAuthenticated) {
      window.location.replace(
        `/auth/signin?backlink=${encodeURIComponent(SIGNIN_BACKLINK)}`,
      );
      return;
    }

    const result = buildSupplyRequestPayload({
      values,
      customActiveDays,
      customActiveDaysInput,
      visibility: "OPEN_BID",
      referenceImage,
    });

    if (!result.ok) {
      Object.entries(result.fieldErrors).forEach(([field, message]) => {
        if (!message) return;
        form.setError(field as keyof SupplyRequestFormValues, { message });
      });
      return;
    }

    createRequest.mutate(result.payload, {
      onSuccess: (data) => {
        if (!data) return;
        setSubmittedRequest(data);
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
    });
  });

  if (profileLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-background">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (submittedRequest) {
    const proposalsCount = submittedRequest.proposalsCount ?? 0;

    return (
      <div className="mx-auto min-h-dvh w-full max-w-md bg-background px-4 py-6" dir="rtl">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="mb-8"
          onClick={() => router.push("/suppliers")}
          aria-label="بازگشت"
        >
          <ChevronRight className="size-5" />
        </Button>

        <div className="pt-2 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Check className="size-7" strokeWidth={2.5} />
          </div>
          <h1 className="mt-5 text-xl font-bold tracking-tight">درخواست شما ثبت شد</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            درخواست برای تأمین‌کنندگان مناسب ارسال می‌شود.
          </p>

          <div className="mt-10">
            <p className="text-5xl font-bold tabular-nums tracking-tight">
              {proposalsCount.toLocaleString("fa-IR")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">پیشنهاد دریافت شده</p>
            <p className="mt-4 text-xs text-muted-foreground/80">
              {proposalsCount > 0 ? "پیشنهادها را بررسی کنید" : "در انتظار اولین پیشنهاد..."}
            </p>
          </div>

          <div className="mt-10 space-y-3 border-t border-border pt-6 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">محصول</span>
              <span className="font-medium">{submittedRequest.title}</span>
            </div>
            {submittedRequest.quantity ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">مقدار</span>
                <span className="font-medium">
                  {Number(submittedRequest.quantity).toLocaleString("fa-IR")}{" "}
                  {submittedRequest.unit ? PRICE_UNIT_LABELS[submittedRequest.unit] : ""}
                </span>
              </div>
            ) : null}
            {submittedRequest.cityName || submittedRequest.provinceName ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">محل تحویل</span>
                <span className="font-medium">
                  {[submittedRequest.provinceName, submittedRequest.cityName]
                    .filter(Boolean)
                    .join("، ")}
                </span>
              </div>
            ) : null}
            {submittedRequest.deliveryMode ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">زمان تحویل</span>
                <span className="font-medium">
                  {MARKETPLACE_DELIVERY_MODE_LABELS[submittedRequest.deliveryMode]}
                </span>
              </div>
            ) : null}
            {submittedRequest.expiresAt ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">فعال تا</span>
                <span className="font-medium">
                  {new Date(submittedRequest.expiresAt).toLocaleDateString("fa-IR", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            ) : null}
          </div>

          <div className="mt-8 space-y-2">
            <Button
              className="w-full rounded-xl py-5"
              onClick={() => router.push(`/profile/requests/${submittedRequest.id}`)}
            >
              مشاهده درخواست
            </Button>
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={() => router.push("/profile/requests")}
            >
              پیگیری پیشنهادها
            </Button>
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={() => {
                setSubmittedRequest(null);
                resetExtras();
                form.reset(createSupplyRequestDefaultValues());
              }}
            >
              ثبت درخواست جدید
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto min-h-dvh w-full max-w-md bg-background" dir="rtl">
        <header className="fixed inset-x-0 top-0 z-30 mx-auto w-full max-w-md border-b border-border bg-background/95 backdrop-blur">
          <div className="flex items-center gap-2 px-4 py-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={backToSuppliers}
              aria-label="بازگشت"
            >
              <ChevronRight className="size-5" />
            </Button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base font-bold">درخواست تأمین</h1>
              <p className="text-xs text-muted-foreground">
                درخواست خود را ثبت کنید تا تأمین‌کنندگان مناسب پیشنهاد ارسال کنند.
              </p>
            </div>
          </div>
        </header>

        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-5 px-4 pb-28 pt-[4.75rem]">
            <SupplyRequestFormFields
              form={form}
              isPending={createRequest.isPending}
              locationLabel={locationLabel}
              provincesLoading={provincesLoading}
              onOpenLocation={() => setLocationOpen(true)}
              showTargetSupplierRoles
              referenceImage={referenceImage}
              onReferenceImageChange={setReferenceImage}
              customActiveDays={customActiveDays}
              onCustomActiveDaysChange={setCustomActiveDays}
              customActiveDaysInput={customActiveDaysInput}
              onCustomActiveDaysInputChange={setCustomActiveDaysInput}
            />

            <div className="sticky bottom-0 -mx-4 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
              <Button
                type="submit"
                disabled={!canSubmit}
                className={cn(
                  "w-full rounded-xl py-5",
                  !canSubmit &&
                    "bg-muted text-muted-foreground hover:bg-muted hover:text-muted-foreground disabled:opacity-100",
                )}
              >
                {createRequest.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    در حال ثبت...
                  </>
                ) : (
                  "ثبت درخواست تأمین"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>

      <ProductLocationSheet
        open={locationOpen}
        onOpenChange={setLocationOpen}
        provinces={provinces}
        cities={cities}
        provinceId={provinceId || null}
        cityId={cityId || null}
        provincesLoading={provincesLoading}
        citiesLoading={citiesLoading}
        onProvinceChange={(id) => {
          form.setValue("provinceId", id ?? 0);
          form.setValue("cityId", 0);
          form.clearErrors("cityId");
        }}
        onCityChange={(id) => {
          form.setValue("cityId", id ?? 0);
          if (id) form.clearErrors("cityId");
        }}
      />
    </>
  );
};
