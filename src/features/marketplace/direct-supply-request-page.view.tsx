"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image } from "@/components/app-image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BadgeCheck,
  Check,
  ChevronRight,
  Loader2,
  Lock,
  Package,
} from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessBySlug } from "@/features/businesses/api/use-business-by-slug.api";
import type {
  MarketplaceRequest,
  PriceUnit,
} from "@/features/businesses/types";
import { resolveBusinessDisplayName } from "@/features/businesses/utils/business-display-name";
import { useCreateMarketplaceRequest } from "@/features/marketplace/api/use-marketplace.api";
import type { SupplyStack } from "@/features/marketplace/api/use-marketplace.api";
import {
  SupplyRequestFormFields,
  useSupplyRequestFormExtras,
} from "@/features/marketplace/components/supply-request-form-fields.view";
import {
  buildSupplyRequestPayload,
  getSupplyRequestMissingHints,
  createSupplyRequestDefaultValues,
  supplyRequestCopy,
  INPUTS_QUANTITY_UNITS,
  QUANTITY_UNITS,
  type SupplyRequestFormValues,
} from "@/features/marketplace/components/supply-request-form.shared";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { resolveStorageUrl } from "@/features/profile/profile.utils";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export type DirectSupplyRequestPageViewProps = {
  slug: string;
  stack?: SupplyStack;
};

export const DirectSupplyRequestPageView = ({
  slug,
  stack = "PRODUCT",
}: DirectSupplyRequestPageViewProps) => {
  const copy = supplyRequestCopy(stack);
  const router = useRouter();
  const searchParams = useSearchParams();
  const hubBase = stack === "INPUTS" ? `/inputs/${slug}` : `/suppliers/${slug}`;
  const requestPath = useMemo(() => {
    const query = searchParams.toString();
    return query ? `${hubBase}/request?${query}` : `${hubBase}/request`;
  }, [hubBase, searchParams]);
  const isAuthenticated = useIsAuthenticated();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const {
    data: business,
    isLoading: businessLoading,
    isError,
  } = useBusinessBySlug(slug, stack);
  const createRequest = useCreateMarketplaceRequest(stack);
  const {
    referenceImage,
    setReferenceImage,
    customActiveDays,
    setCustomActiveDays,
    customActiveDaysInput,
    setCustomActiveDaysInput,
  } = useSupplyRequestFormExtras();

  const [submittedRequest, setSubmittedRequest] =
    useState<MarketplaceRequest | null>(null);
  const redirectedToSignInRef = useRef(false);

  const backToProfile = () => {
    router.replace(stack === "INPUTS" ? `/inputs/${slug}` : `/suppliers/${slug}`);
  };

  const selectedProduct = useMemo(() => {
    const title = searchParams.get("title")?.trim() || "";
    if (!title) return null;

    const productId = Number(searchParams.get("productId"));
    const capacity = searchParams.get("capacity")?.trim() || "";
    const unit = searchParams.get("unit")?.trim() || "";
    const quantity = searchParams.get("quantity")?.trim() || "";

    return {
      id: Number.isFinite(productId) && productId > 0 ? productId : null,
      title,
      capacity,
      unit,
      quantity,
    };
  }, [searchParams]);

  const form = useForm<SupplyRequestFormValues>({
    defaultValues: createSupplyRequestDefaultValues(stack),
    mode: "onChange",
  });

  const businessName = business ? resolveBusinessDisplayName(business) : "";
  const logoUrl = resolveStorageUrl(
    business?.media?.logoUrl ||
      business?.logoPath ||
      business?.media?.displayLogoUrl,
  );
  const isEquipmentBusiness =
    business?.kind === "DRONE" ||
    business?.kind === "COMBINE" ||
    business?.applicationCategory === "DRONE" ||
    business?.applicationCategory === "COMBINE";
  const isOwnBusiness =
    Boolean(profile?.id) &&
    Boolean(business?.ownerUserId) &&
    business?.ownerUserId === profile?.id;

  const canSubmit =
    Boolean(business?.id) &&
    !isOwnBusiness &&
    !isEquipmentBusiness &&
    !createRequest.isPending;

  useEffect(() => {
    if (!selectedProduct?.title) return;

    form.setValue("title", selectedProduct.title, {
      shouldValidate: true,
      shouldDirty: true,
    });

    const description = selectedProduct.capacity
      ? stack === "INPUTS"
        ? `درخواست نهاده «${selectedProduct.title}». ظرفیت تأمین: ${selectedProduct.capacity}. لطفاً قیمت، موجودی، بسته‌بندی و زمان تحویل را اعلام کنید.`
        : `درخواست تأمین برای «${selectedProduct.title}». ظرفیت تأمین: ${selectedProduct.capacity}. لطفاً جزئیات قیمت، زمان تحویل و شرایط خرید را اعلام کنید.`
      : stack === "INPUTS"
        ? `درخواست نهاده «${selectedProduct.title}». لطفاً قیمت، موجودی و شرایط تأمین را اعلام کنید.`
        : `درخواست تأمین برای «${selectedProduct.title}». لطفاً جزئیات قیمت، زمان تحویل و شرایط خرید را اعلام کنید.`;

    form.setValue("description", description, {
      shouldValidate: true,
      shouldDirty: true,
    });

    const allowedUnits: PriceUnit[] = (
      stack === "INPUTS" ? INPUTS_QUANTITY_UNITS : QUANTITY_UNITS
    ).map((option) => option.id);
    if (allowedUnits.includes(selectedProduct.unit as PriceUnit)) {
      form.setValue("unit", selectedProduct.unit as PriceUnit, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }

    const qty = Number(selectedProduct.quantity);
    if (Number.isFinite(qty) && qty > 0) {
      form.setValue("quantity", qty, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [form, selectedProduct, stack]);

  useEffect(() => {
    if (profileLoading) return;
    if (!isAuthenticated && !redirectedToSignInRef.current) {
      redirectedToSignInRef.current = true;
      window.location.replace(
        `/auth/signin?backlink=${encodeURIComponent(requestPath)}`,
      );
    }
  }, [isAuthenticated, profileLoading, requestPath]);

  useEffect(() => {
    if (!business || businessLoading) return;
    if (isEquipmentBusiness) {
      router.replace(stack === "INPUTS" ? `/inputs/${slug}` : `/suppliers/${slug}`);
    }
  }, [business, businessLoading, isEquipmentBusiness, router, slug]);

  const onSubmit = form.handleSubmit(
    (values) => {
      if (!isAuthenticated || !business?.id || isOwnBusiness) return;

      const result = buildSupplyRequestPayload({
        values,
        customActiveDays,
        customActiveDaysInput,
        visibility: "DIRECT",
        targetBusinessId: business.id,
        listingId: selectedProduct?.id && selectedProduct.id > 0 ? selectedProduct.id : undefined,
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

  if (profileLoading || businessLoading || !isAuthenticated) {
    return (
      <div
        className="mx-auto min-h-dvh w-full max-w-md bg-background px-4 py-6"
        dir="rtl"
      >
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="mt-6 h-24 w-full rounded-2xl" />
        <Skeleton className="mt-4 h-40 w-full rounded-2xl" />
        <Skeleton className="mt-4 h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !business) {
    return (
      <div
        className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center bg-background px-4 text-center"
        dir="rtl"
      >
        <p className="text-sm text-muted-foreground">تأمین‌کننده یافت نشد</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push(stack === "INPUTS" ? "/inputs" : "/suppliers")}
        >
          بازگشت به فهرست
        </Button>
      </div>
    );
  }

  if (submittedRequest) {
    return (
      <div
        className="mx-auto min-h-dvh w-full max-w-md bg-background px-4 py-6"
        dir="rtl"
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="mb-8"
          onClick={backToProfile}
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
            درخواست مستقیم به {businessName} ارسال شد.
          </p>

          <div className="mt-8 space-y-2">
            <Button
              className="w-full rounded-xl py-5"
              onClick={() =>
                router.push(
                  `/profile/requests/${submittedRequest.id}${stack === "INPUTS" ? "?stack=INPUTS" : ""}`,
                )
              }
            >
              مشاهده درخواست
            </Button>
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={backToProfile}
            >
              بازگشت به پروفایل تأمین‌کننده
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background" dir="rtl">
      <header className="fixed inset-x-0 top-0 z-30 mx-auto w-full max-w-md border-b border-border bg-background/95 backdrop-blur">
        <div className="flex items-center gap-2 px-4 py-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0"
            onClick={backToProfile}
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-bold">
              درخواست از {businessName}
            </h1>
            <p className="text-xs text-muted-foreground">
              {copy.directSubtitle}
            </p>
          </div>
        </div>
      </header>

      <Form {...form}>
        <form onSubmit={onSubmit} className="space-y-5 px-4 pb-28 pt-[4.75rem]">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-center gap-3">
              <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-primary/15">
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-sm font-bold text-primary">
                    {businessName.slice(0, 1)}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-muted-foreground">
                  {copy.directTo}
                </p>
                <p className="truncate text-sm font-bold">{businessName}</p>
                {[business.cityName, business.provinceName].filter(Boolean)
                  .length > 0 ? (
                  <p className="truncate text-[11px] text-muted-foreground">
                    {[business.cityName, business.provinceName]
                      .filter(Boolean)
                      .join("، ")}
                  </p>
                ) : null}
              </div>
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-primary ring-1 ring-primary/15">
                <Lock className="size-4" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-primary/90">
              <BadgeCheck className="size-3.5" />
              <span>{copy.directLock}</span>
            </div>
          </div>

          {selectedProduct ? (
            <div className="rounded-2xl border border-[#e5eae6] bg-[#fafbfa] p-4">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Package className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    {copy.selectedItemLabel}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#171d18]">
                    {selectedProduct.title}
                  </p>
                  {selectedProduct.capacity ? (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      ظرفیت تأمین: {selectedProduct.capacity}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {isOwnBusiness ? (
            <div className="rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center">
              <p className="text-sm font-medium">
                نمی‌توانید برای کسب‌وکار خودتان درخواست ثبت کنید
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => router.push("/profile")}
                // Hidden until business APIs are ready
                // onClick={() => router.push(`/profile/business/${business.id}`)}
              >
                مدیریت کسب‌وکار
              </Button>
            </div>
          ) : (
            <>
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
                  disabled={!canSubmit}
                  className={cn("w-full rounded-xl py-5")}
                >
                  {createRequest.isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      در حال ثبت...
                    </>
                  ) : (
                    `ارسال درخواست به ${businessName}`
                  )}
                </Button>
              </div>
            </>
          )}
        </form>
      </Form>
    </div>
  );
};
