"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronRight, Loader2 } from "lucide-react";
import { parseAsInteger, useQueryState } from "nuqs";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useNavigateBack } from "@/hooks/use-navigate-back";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  MOBILE_FIXED_HEADER_PT,
  MobileFixedPageHeader,
} from "@/components/mobile-fixed-page-header.view";
import { Form } from "@/components/ui/form";
import type { MarketplaceRequest } from "@/features/businesses/types";
import { PRICE_UNIT_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import {
  useCreateMarketplaceRequest,
  useMarketplaceRequestDetail,
} from "@/features/marketplace/api/use-marketplace.api";
import type { SupplyStack } from "@/features/marketplace/api/use-marketplace.api";
import {
  SupplyRequestFormFields,
  useSupplyRequestFormExtras,
} from "@/features/marketplace/components/supply-request-form-fields.view";
import {
  buildSupplyRequestPayload,
  canSubmitSupplyRequest,
  getSupplyRequestMissingHints,
  createSupplyRequestDefaultValues,
  supplyRequestCopy,
  type SupplyRequestFormValues,
} from "@/features/marketplace/components/supply-request-form.shared";
import { buildRequestDetailHref } from "@/features/marketplace/marketplace-urls.utils";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";

const valuesFromPriorRequest = (
  stack: SupplyStack,
  prior: MarketplaceRequest,
): SupplyRequestFormValues => {
  const defaults = createSupplyRequestDefaultValues(stack);
  const qty =
    prior.quantity != null && prior.quantity !== ""
      ? Number(prior.quantity)
      : undefined;
  return {
    ...defaults,
    title: prior.title?.trim() || defaults.title,
    productType: prior.productType?.trim() || defaults.productType,
    quantity: Number.isFinite(qty) ? qty : undefined,
    unit: prior.unit ?? defaults.unit,
    description: prior.description?.trim() || defaults.description,
    provinceId: prior.provinceId ?? undefined,
    cityId: prior.cityId ?? undefined,
  };
};

export const SupplyRequestPageView = ({
  stack = "PRODUCT",
}: {
  stack?: SupplyStack;
}) => {
  const copy = supplyRequestCopy(stack);
  const router = useRouter();
  const isAuthenticated = useIsAuthenticated();
  const { isLoading: profileLoading } = useProfile();
  const createRequest = useCreateMarketplaceRequest(stack);
  const {
    referenceImage,
    setReferenceImage,
    customActiveDays,
    setCustomActiveDays,
    customActiveDaysInput,
    setCustomActiveDaysInput,
    resetExtras,
  } = useSupplyRequestFormExtras();

  const [submittedRequest, setSubmittedRequest] =
    useState<MarketplaceRequest | null>(null);
  const redirectedToSignInRef = useRef(false);
  const prefilledAgainRef = useRef(false);

  const [againId] = useQueryState("again", parseAsInteger);
  const priorRequestQuery = useMarketplaceRequestDetail(
    againId ?? 0,
    stack,
  );
  const isPrefilling =
    againId != null &&
    againId > 0 &&
    (priorRequestQuery.isLoading || priorRequestQuery.isFetching) &&
    !prefilledAgainRef.current;

  const backToHub = useNavigateBack(copy.hubPath);

  const form = useForm<SupplyRequestFormValues>({
    defaultValues: createSupplyRequestDefaultValues(stack),
    mode: "onChange",
  });

  useEffect(() => {
    if (profileLoading) return;
    if (!isAuthenticated && !redirectedToSignInRef.current) {
      redirectedToSignInRef.current = true;
      window.location.replace(
        `/auth/signin?backlink=${encodeURIComponent(copy.signinBacklink)}`,
      );
    }
  }, [copy.signinBacklink, isAuthenticated, profileLoading]);

  useEffect(() => {
    if (prefilledAgainRef.current) return;
    if (againId == null || againId <= 0) return;
    const prior = priorRequestQuery.data;
    if (!prior) return;
    prefilledAgainRef.current = true;
    form.reset(valuesFromPriorRequest(stack, prior));
  }, [againId, form, priorRequestQuery.data, stack]);

  const onSubmit = form.handleSubmit(
    (values) => {
      if (!isAuthenticated) {
        window.location.replace(
          `/auth/signin?backlink=${encodeURIComponent(copy.signinBacklink)}`,
        );
        return;
      }

      const result = buildSupplyRequestPayload({
        values,
        customActiveDays,
        customActiveDaysInput,
        visibility: "OPEN_BID",
        stack,
        referenceImage,
      });

      if (!result.ok) {
        Object.entries(result.fieldErrors).forEach(([field, message]) => {
          if (!message) return;
          form.setError(field as keyof SupplyRequestFormValues, { message });
        });
        const hints = getSupplyRequestMissingHints(form, {
          customActiveDays,
          customActiveDaysInput,
          stack,
        });
        toast.error(hints[0] ?? "لطفاً فیلدهای الزامی را کامل کنید");
        return;
      }

      createRequest.mutate(result.payload, {
        onSuccess: (data) => {
          if (!data) return;
          toast.success("درخواست شما ثبت شد");
          setSubmittedRequest(data);
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      });
    },
    () => {
      const hints = getSupplyRequestMissingHints(form, {
        customActiveDays,
        customActiveDaysInput,
        stack,
      });
      toast.error(hints[0] ?? "لطفاً فیلدهای الزامی را کامل کنید");
    },
  );

  if (profileLoading || !isAuthenticated || isPrefilling) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-background">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (submittedRequest) {
    const proposalsCount = submittedRequest.proposalsCount ?? 0;

    return (
      <div
        className="mx-auto min-h-dvh w-full max-w-md bg-background px-4 py-6 "
        dir="rtl"
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="mb-8"
          onClick={() => router.push(copy.hubPath)}
          aria-label="بازگشت"
        >
          <ChevronRight className="size-5" />
        </Button>

        <div className="pt-2 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Check className="size-7" strokeWidth={2.5} />
          </div>
          <h1 className="mt-5 text-xl font-bold tracking-tight">
            درخواست شما ثبت شد
          </h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            درخواست برای تأمین‌کنندگان مناسب ارسال می‌شود.
          </p>

          <div className="mt-10">
            <p className="text-5xl font-bold tabular-nums tracking-tight">
              {proposalsCount.toLocaleString("fa-IR")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              پیشنهاد دریافت شده
            </p>
            <p className="mt-4 text-xs text-muted-foreground/80">
              {proposalsCount > 0
                ? "پیشنهادها را بررسی کنید"
                : "در انتظار اولین پیشنهاد..."}
            </p>
          </div>

          <div className="mt-10 space-y-3 border-t border-border pt-6 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">
                {copy.successItemLabel}
              </span>
              <span className="font-medium">{submittedRequest.title}</span>
            </div>
            {submittedRequest.quantity ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">مقدار</span>
                <span className="font-medium">
                  {Number(submittedRequest.quantity).toLocaleString("fa-IR")}{" "}
                  {submittedRequest.unit
                    ? PRICE_UNIT_LABELS[submittedRequest.unit]
                    : ""}
                </span>
              </div>
            ) : null}
            {submittedRequest.expiresAt ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">فعال تا</span>
                <span className="font-medium">
                  {new Date(submittedRequest.expiresAt).toLocaleDateString(
                    "fa-IR",
                    {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    },
                  )}
                </span>
              </div>
            ) : null}
            {submittedRequest.cityName || submittedRequest.provinceName ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">محل تحویل</span>
                <span className="font-medium">
                  {[submittedRequest.cityName, submittedRequest.provinceName]
                    .filter(Boolean)
                    .join("، ")}
                </span>
              </div>
            ) : null}
          </div>

          <div className="mt-8 space-y-2">
            <Button
              className="w-full rounded-xl py-5"
              onClick={() =>
                router.push(
                  buildRequestDetailHref(submittedRequest.id, { stack }),
                )
              }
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
                form.reset(createSupplyRequestDefaultValues(stack));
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
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background" dir="rtl">
      <MobileFixedPageHeader
        title={copy.pageTitle}
        subtitle={
          againId
            ? "جزئیات از درخواست قبلی پر شده — در صورت نیاز ویرایش کنید"
            : copy.pageSubtitle
        }
        onBack={backToHub}
      />

      <Form {...form}>
        <form
          onSubmit={onSubmit}
          className={cn("space-y-5 px-4 pb-28", MOBILE_FIXED_HEADER_PT)}
        >
          <SupplyRequestFormFields
            form={form}
            stack={stack}
            isPending={createRequest.isPending}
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
              disabled={
                !canSubmitSupplyRequest(form, {
                  customActiveDays,
                  customActiveDaysInput,
                  isPending: createRequest.isPending,
                  stack,
                })
              }
              className={cn("w-full rounded-xl py-5")}
            >
              {createRequest.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  در حال ثبت...
                </>
              ) : (
                copy.submitLabel
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};
