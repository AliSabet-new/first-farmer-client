"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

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
import { useCreateEquipmentRequest } from "@/features/equipment/api/use-equipment.api";
import {
  EQUIPMENT_KIND_LABELS,
  EQUIPMENT_MODE_LABELS,
  OPERATION_TYPE_LABELS,
  type DroneOperationType,
  type EquipmentKind,
  type EquipmentMode,
  type EquipmentRequestVisibility,
} from "@/features/equipment/types";
import { ProductLocationSheet } from "@/features/products/create/components/product-location-sheet.view";
import { ProductMapPicker } from "@/features/products/create/components/product-map-picker.view";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";
import { useProfile } from "@/features/profile/api/use-profile.api";

type EquipmentRequestSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipmentKind: EquipmentKind;
  visibility?: EquipmentRequestVisibility;
  targetBusinessId?: number;
  targetOfferingId?: number;
  defaultTitle?: string;
};

type FormValues = {
  title: string;
  description: string;
  mode: EquipmentMode;
  provinceId: number;
  cityId: number;
  latitude?: number;
  longitude?: number;
  acreageHectares?: string;
  crop?: string;
  operationType?: DroneOperationType;
  rentalDays?: string;
  requiresOperator: boolean;
  radiusKm: string;
};

export const EquipmentRequestSheet = ({
  open,
  onOpenChange,
  equipmentKind,
  visibility = "DIRECT",
  targetBusinessId,
  targetOfferingId,
  defaultTitle,
}: EquipmentRequestSheetProps) => {
  const router = useRouter();
  const { isLoading: profileLoading } = useProfile();
  const isAuthenticated = useIsAuthenticated();
  const createRequest = useCreateEquipmentRequest();
  const { data: provinces = [] } = useProvinces();
  const [locationOpen, setLocationOpen] = useState(false);

  const form = useForm<FormValues>({
    defaultValues: {
      title: defaultTitle ?? "",
      description: "",
      mode: "SERVICE",
      provinceId: 0,
      cityId: 0,
      requiresOperator: true,
      radiusKm: "50",
    },
  });

  const provinceId = form.watch("provinceId");
  const cityId = form.watch("cityId");
  const mode = form.watch("mode");
  const { data: cities = [] } = useCities(provinceId || null);

  useEffect(() => {
    if (!open) {
      form.reset({
        title: defaultTitle ?? "",
        description: "",
        mode: "SERVICE",
        provinceId: 0,
        cityId: 0,
        requiresOperator: true,
        radiusKm: "50",
      });
      return;
    }
    if (profileLoading) return;
    if (!isAuthenticated) {
      onOpenChange(false);
      window.location.href = `/auth/signin?backlink=${encodeURIComponent(window.location.pathname)}`;
    }
  }, [open, defaultTitle, form, isAuthenticated, onOpenChange, profileLoading]);

  const provinceLabel = provinces.find((p) => p.id === provinceId)?.name;
  const cityLabel = cities.find((c) => c.id === cityId)?.name;

  const onSubmit = form.handleSubmit((values) => {
    if (!values.provinceId || !values.cityId) {
      form.setError("cityId", { message: "انتخاب شهر مزرعه الزامی است" });
      return;
    }
    if (values.latitude == null || values.longitude == null) {
      form.setError("latitude", { message: "موقعیت مزرعه روی نقشه الزامی است" });
      return;
    }

    createRequest.mutate(
      {
        equipmentKind,
        visibility,
        mode: values.mode,
        targetBusinessId: visibility === "DIRECT" ? targetBusinessId : undefined,
        targetOfferingId: visibility === "DIRECT" ? targetOfferingId : undefined,
        title: values.title.trim(),
        description: values.description.trim(),
        provinceId: values.provinceId,
        cityId: values.cityId,
        latitude: values.latitude,
        longitude: values.longitude,
        radiusKm: Number(values.radiusKm) || 50,
        acreageHectares: values.acreageHectares ? Number(values.acreageHectares) : undefined,
        crop: values.crop?.trim() || undefined,
        operationType: values.operationType,
        rentalDays: values.rentalDays ? Number(values.rentalDays) : undefined,
        requiresOperator: values.requiresOperator,
      },
      {
        onSuccess: (data) => {
          onOpenChange(false);
          if (data?.id) router.push(`/equipment/requests/${data.id}`);
        },
      },
    );
  });

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="mx-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl px-5"
        >
          <div className="mx-auto mt-1 h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
          <SheetHeader className="px-0 pt-3 text-right">
            <SheetTitle>
              درخواست {EQUIPMENT_KIND_LABELS[equipmentKind]}
              {visibility === "DIRECT" ? " · مستقیم" : " · نزدیک‌ترین‌ها"}
            </SheetTitle>
            <SheetDescription>
              جزئیات مزرعه و نوع نیاز را وارد کنید تا پیشنهاد دریافت کنید.
            </SheetDescription>
          </SheetHeader>

          <Form {...form}>
            <form onSubmit={onSubmit} className="mt-4 space-y-4 pb-6">
              <FormField
                control={form.control}
                name="title"
                rules={{ required: "عنوان الزامی است", minLength: { value: 3, message: "حداقل ۳ کاراکتر" } }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>عنوان</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="مثلاً سم‌پاشی گندم" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                rules={{ required: "شرح الزامی است", minLength: { value: 10, message: "حداقل ۱۰ کاراکتر" } }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>شرح درخواست</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={4} placeholder="جزئیات کار، زمان و شرایط..." />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="mode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>نوع نیاز</FormLabel>
                    <div className="flex gap-2">
                      {(["SERVICE", "RENTAL"] as EquipmentMode[]).map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => field.onChange(value)}
                          className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition ${
                            field.value === value
                              ? "border-primary bg-primary/5 text-primary"
                              : "text-muted-foreground"
                          }`}
                        >
                          {EQUIPMENT_MODE_LABELS[value]}
                        </button>
                      ))}
                    </div>
                  </FormItem>
                )}
              />

              <MobileSearchPickerRow
                label="استان و شهر مزرعه"
                value={
                  provinceLabel && cityLabel
                    ? `${provinceLabel}، ${cityLabel}`
                    : provinceLabel || ""
                }
                placeholder="انتخاب موقعیت مزرعه"
                onClick={() => setLocationOpen(true)}
              />
              <FormMessage>{form.formState.errors.cityId?.message}</FormMessage>

              <ProductMapPicker
                latitude={form.watch("latitude")}
                longitude={form.watch("longitude")}
                onChange={(coords) => {
                  form.setValue("latitude", coords?.latitude);
                  form.setValue("longitude", coords?.longitude);
                }}
                markerLabel="مزرعه"
                required
                error={form.formState.errors.latitude?.message}
              />

              {equipmentKind === "DRONE" && mode === "SERVICE" ? (
                <FormField
                  control={form.control}
                  name="operationType"
                  rules={{ required: "نوع عملیات الزامی است" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>نوع عملیات پهپاد</FormLabel>
                      <div className="flex flex-wrap gap-2">
                        {(Object.keys(OPERATION_TYPE_LABELS) as DroneOperationType[]).map((op) => (
                          <button
                            key={op}
                            type="button"
                            onClick={() => field.onChange(op)}
                            className={`rounded-full border px-3 py-1 text-xs transition ${
                              field.value === op
                                ? "border-primary bg-primary text-primary-foreground"
                                : "text-muted-foreground"
                            }`}
                          >
                            {OPERATION_TYPE_LABELS[op]}
                          </button>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : null}

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="acreageHectares"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>مساحت (هکتار)</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" inputMode="decimal" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="crop"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>محصول</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="گندم، جو..." />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {mode === "RENTAL" ? (
                <FormField
                  control={form.control}
                  name="rentalDays"
                  rules={{ required: "تعداد روز اجاره الزامی است" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>تعداد روز اجاره</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" inputMode="numeric" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : null}

              {visibility === "OPEN_BID" ? (
                <FormField
                  control={form.control}
                  name="radiusKm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>شعاع جستجو (کیلومتر)</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              ) : null}

              <Button type="submit" className="w-full" disabled={createRequest.isPending}>
                {createRequest.isPending ? <Loader2 className="size-4 animate-spin" /> : "ثبت درخواست"}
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
        overlayClassName="z-[320]"
        contentClassName="z-[330]"
        entityLabel="مزرعه"
        onProvinceChange={(id) => {
          form.setValue("provinceId", id ?? 0);
          form.setValue("cityId", 0);
        }}
        onCityChange={(id) => {
          form.setValue("cityId", id ?? 0);
        }}
      />
    </>
  );
};
