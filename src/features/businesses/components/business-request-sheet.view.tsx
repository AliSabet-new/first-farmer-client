"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useCities, useProvinces } from "@/features/ads/api/use-locations.api";
import { useCreateMarketplaceRequest } from "@/features/marketplace/api/use-marketplace.api";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import type { MarketplaceRequestVisibility, PriceUnit } from "@/features/businesses/types";
import { PRICE_UNIT_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { cn } from "@/lib/utils";

type BusinessRequestSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessId?: number;
  businessName?: string;
  visibility?: MarketplaceRequestVisibility;
};

type RequestFormValues = {
  title: string;
  description: string;
  quantity: string;
  unit: PriceUnit;
  provinceId: number;
  cityId: number;
};

const UNITS: PriceUnit[] = ["TON", "KG", "UNIT", "BOX", "BUNCH"];

export const BusinessRequestSheet = ({
  open,
  onOpenChange,
  businessId,
  businessName,
  visibility = "DIRECT",
}: BusinessRequestSheetProps) => {
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const { mutate: createRequest, isPending } = useCreateMarketplaceRequest();
  const { data: provinces = [], isLoading: provincesLoading } = useProvinces();

  const [locationOpen, setLocationOpen] = useState(false);

  const form = useForm<RequestFormValues>({
    defaultValues: {
      title: "",
      description: "",
      quantity: "",
      unit: "TON",
      provinceId: 0,
      cityId: 0,
    },
  });

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const unit = form.watch("unit");
  const { data: cities = [], isLoading: citiesLoading } = useCities(provinceId || null);

  useEffect(() => {
    if (!open) {
      form.reset();
      setLocationOpen(false);
      return;
    }

    if (profileLoading) return;

    if (!isAuthenticated) {
      onOpenChange(false);
      window.location.href = `/auth/signin?backlink=${encodeURIComponent(
        typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : "/suppliers",
      )}`;
    }
  }, [open, form, isAuthenticated, onOpenChange, profileLoading]);

  const provinceLabel = provinces.find((p) => p.id === provinceId)?.name;
  const cityLabel = cities.find((c) => c.id === cityId)?.name;
  const locationLabel =
    provinceLabel && cityLabel ? `${provinceLabel}، ${cityLabel}` : provinceLabel;

  const onSubmit = form.handleSubmit((values) => {
    if (!isAuthenticated) return;

    if (!values.provinceId || !values.cityId) {
      form.setError("cityId", { message: "انتخاب شهر تحویل الزامی است" });
      return;
    }

    const quantity = Number(values.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      form.setError("quantity", { message: "مقدار باید بیشتر از صفر باشد" });
      return;
    }

    createRequest(
      {
        title: values.title,
        description: values.description,
        quantity,
        unit: values.unit,
        provinceId: values.provinceId,
        cityId: values.cityId,
        visibility,
        targetBusinessId: visibility === "DIRECT" ? businessId : undefined,
      },
      {
        onSuccess: () => {
          toast.success("درخواست برای تأمین‌کنندگان ارسال شد");
          onOpenChange(false);
        },
      },
    );
  });

  if (profileLoading || !isAuthenticated) return null;

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          hideCloseButton
          overlayClassName="z-[300]"
          className="z-[310] mx-auto max-h-[90dvh] w-full max-w-md gap-0 overflow-hidden rounded-t-3xl border-0 px-0 pb-6 pt-2 shadow-[0_-8px_40px_rgba(0,0,0,0.12)]"
        >
          <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
          <SheetHeader className="px-5 pb-0 pt-3 text-right">
            <SheetTitle className="text-base">ثبت درخواست خرید</SheetTitle>
            <SheetDescription>
              {visibility === "DIRECT" && businessName
                ? `درخواست مستقیم به ${businessName} — تأمین‌کننده پیشنهاد قیمت می‌دهد`
                : "این درخواست برای همه تأمین‌کنندگان فعال ارسال می‌شود تا پیشنهاد قیمت بدهند"}
            </SheetDescription>
          </SheetHeader>

          <Form {...form}>
            <form
              onSubmit={onSubmit}
              className="scrollbar-none mt-4 max-h-[min(70dvh,36rem)] space-y-4 overflow-y-auto px-5"
              dir="rtl"
            >
              <FormField
                control={form.control}
                name="title"
                rules={{
                  required: "عنوان الزامی است",
                  minLength: { value: 3, message: "عنوان باید حداقل ۳ کاراکتر باشد" },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>محصول مورد نیاز</FormLabel>
                    <FormControl>
                      <Input placeholder="مثلاً گندم دیم درجه یک" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                rules={{
                  required: "شرح درخواست الزامی است",
                  minLength: { value: 10, message: "شرح درخواست باید حداقل ۱۰ کاراکتر باشد" },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>مشخصات مورد درخواست</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder="جزئیات کیفیت، زمان تحویل، بسته‌بندی و شرایط خرید"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <FormField
                  control={form.control}
                  name="quantity"
                  rules={{ required: "مقدار الزامی است" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>مقدار مورد نیاز</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="مثلاً 50" dir="ltr" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex flex-wrap gap-1.5">
                  {UNITS.map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => form.setValue("unit", u)}
                      className={cn(
                        "rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition",
                        unit === u
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-card text-muted-foreground hover:bg-muted/50",
                      )}
                    >
                      {PRICE_UNIT_LABELS[u]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <MobileSearchPickerRow
                  label="شهر تحویل"
                  value={locationLabel}
                  placeholder="انتخاب استان و شهر"
                  isLoading={provincesLoading}
                  onClick={() => setLocationOpen(true)}
                />
                {form.formState.errors.cityId?.message ? (
                  <p className="mt-1 text-[12px] text-destructive">
                    {form.formState.errors.cityId.message}
                  </p>
                ) : null}
              </div>

              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                ارسال درخواست به تأمین‌کنندگان
              </Button>
            </form>
          </Form>
        </SheetContent>
      </Sheet>

      <ProductLocationSheet
        open={locationOpen}
        onOpenChange={setLocationOpen}
        provinces={provinces}
        cities={cities}
        provinceId={provinceId || null}
        cityId={cityId || null}
        provincesLoading={provincesLoading}
        citiesLoading={citiesLoading}
        overlayClassName="z-[320]"
        contentClassName="z-[330]"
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
