"use client";

import type { ReactNode } from "react";
import { CalendarRange, FileText, MapPin, Package } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SupplyDeliveryLocationField } from "@/features/marketplace/components/supply-delivery-location-field.view";
import {
  GREENHOUSE_NEED_CTAS,
  type GreenhouseDomainIntent,
  type GreenhouseNeedId,
  type GreenhouseSupplyMode,
} from "@/features/service-providers/greenhouse/greenhouse-ux";
import { cn } from "@/lib/utils";

export type GreenhouseRequestIntent = GreenhouseDomainIntent | "";

export type GreenhousePreferredConditions = {
  formalContract: boolean;
  invoice: boolean;
  healthCert: boolean;
  seedAuthenticity: boolean;
  writtenGuarantee: boolean;
};

export type GreenhouseFormNeed = GreenhouseNeedId | "";

const PREFERRED_OPTIONS = [
  ["formalContract", "قرارداد رسمی"],
  ["invoice", "فاکتور"],
  ["healthCert", "گواهی سلامت"],
  ["seedAuthenticity", "اصالت بذر"],
  ["writtenGuarantee", "ضمانت کتبی"],
] as const;

const RequiredMark = () => (
  <span className="text-destructive" aria-hidden>
    *
  </span>
);

const FieldLabel = ({
  children,
  required,
  optional,
}: {
  children: ReactNode;
  required?: boolean;
  optional?: boolean;
}) => (
  <Label className="text-[13px]">
    {children}
    {required ? (
      <>
        {" "}
        <RequiredMark />
      </>
    ) : null}
    {optional ? (
      <span className="mr-1 font-normal text-muted-foreground">— اختیاری</span>
    ) : null}
  </Label>
);

export function resolveGreenhouseFormNeed(input: {
  intent: GreenhouseRequestIntent;
  requestKind: "SEEDLING" | "SEED";
  stockOrder?: boolean;
}): GreenhouseFormNeed {
  if (input.intent === "RENT_SPACE") return "rent_space";
  if (input.intent === "RESERVE_CAPACITY") return "custom_production";
  if (input.intent === "BUY_INVENTORY") return "nursery";
  return "";
}

export function applyGreenhouseFormNeed(need: GreenhouseFormNeed): {
  intent: GreenhouseRequestIntent;
  requestKind: "SEEDLING" | "SEED";
  supplyMode: GreenhouseSupplyMode | "";
  unit: string;
} {
  if (!need) {
    return { intent: "", requestKind: "SEEDLING", supplyMode: "", unit: "PLANT" };
  }
  if (need === "rent_space") {
    return {
      intent: "RENT_SPACE",
      requestKind: "SEEDLING",
      supplyMode: "",
      unit: "M2",
    };
  }
  if (need === "custom_production") {
    return {
      intent: "RESERVE_CAPACITY",
      requestKind: "SEEDLING",
      supplyMode: "",
      unit: "TRAY",
    };
  }
  return {
    intent: "BUY_INVENTORY",
    requestKind: "SEEDLING",
    supplyMode: "",
    unit: "PLANT",
  };
}

type GreenhouseRequestFormViewProps = {
  hasTarget: boolean;
  specialtySentence: string | null;
  stockOrder: boolean;
  intent: GreenhouseRequestIntent;
  onNeedChange: (next: GreenhouseFormNeed) => void;
  requestKind: "SEEDLING" | "SEED";
  crop: string;
  onCropChange: (value: string) => void;
  variety: string;
  onVarietyChange: (value: string) => void;
  qty: string;
  onQtyChange: (value: string) => void;
  unit: string;
  onUnitChange: (value: string) => void;
  fulfillment: "PICKUP" | "DELIVERY";
  onFulfillmentChange: (value: "PICKUP" | "DELIVERY") => void;
  pickupAvailable: boolean;
  deliveryAvailable: boolean;
  cityId?: number;
  provinceId?: number;
  cityError?: string | null;
  onProvinceChange: (id: number | undefined) => void;
  onCityChange: (id: number | undefined) => void;
  preferred: GreenhousePreferredConditions;
  onPreferredChange: (next: GreenhousePreferredConditions) => void;
  description: string;
  onDescriptionChange: (value: string) => void;
  descriptionError?: string;
  error?: string | null;
  calendar?: ReactNode;
  showCalendar?: boolean;
};

export const GreenhouseRequestFormView = ({
  hasTarget,
  specialtySentence,
  stockOrder,
  intent,
  onNeedChange,
  requestKind,
  crop,
  onCropChange,
  variety,
  onVarietyChange,
  qty,
  onQtyChange,
  unit,
  onUnitChange,
  fulfillment,
  onFulfillmentChange,
  pickupAvailable,
  deliveryAvailable,
  cityId,
  provinceId,
  cityError,
  onProvinceChange,
  onCityChange,
  preferred,
  onPreferredChange,
  description,
  onDescriptionChange,
  descriptionError,
  error,
  calendar,
  showCalendar,
}: GreenhouseRequestFormViewProps) => {
  const need = resolveGreenhouseFormNeed({ intent, requestKind, stockOrder });
  const seedDelivery =
    !stockOrder && requestKind === "SEED" && intent === "BUY_INVENTORY";
  const isCustom = intent === "CUSTOM";
  const showDetails = Boolean(need) || isCustom;

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h3 className="flex items-center gap-1.5 text-[15px] font-bold text-foreground">
          <FileText className="size-4 text-emerald-600" aria-hidden />
          مشخصات درخواست
        </h3>

        {stockOrder ? (
          <p className="flex items-start gap-2 text-[12px] leading-6 text-muted-foreground">
            <Package className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
            سفارش نشای آماده همین عرضه گلخانه است.
          </p>
        ) : null}

        <div className="space-y-2">
          <FieldLabel required>چه چیزی نیاز دارید؟</FieldLabel>
          <select
            value={isCustom ? "custom" : need}
            onChange={(event) => {
              const value = event.target.value;
              if (value === "custom") return;
              onNeedChange(value as GreenhouseFormNeed);
            }}
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-[13px] font-semibold"
          >
            <option value="">انتخاب کنید…</option>
            {GREENHOUSE_NEED_CTAS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.title}
              </option>
            ))}
            {isCustom ? (
              <option value="custom">درخواست آزاد</option>
            ) : null}
          </select>
          {need ? (
            <p className="text-[12px] leading-6 text-muted-foreground">
              {GREENHOUSE_NEED_CTAS.find((item) => item.id === need)?.subtitle}
            </p>
          ) : null}
        </div>

        {showDetails ? (
          <>
            {need !== "rent_space" ? (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <FieldLabel required={!isCustom}>گونه</FieldLabel>
                  <Input
                    value={crop}
                    onChange={(event) => onCropChange(event.target.value)}
                    placeholder="مثلاً گوجه"
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <FieldLabel optional>رقم</FieldLabel>
                  <Input
                    value={variety}
                    onChange={(event) => onVarietyChange(event.target.value)}
                    placeholder="مثلاً ۴۱۲۹"
                    className="h-11 rounded-xl"
                  />
                </div>
              </div>
            ) : null}

            {need && !isCustom ? (
              <div className="space-y-2">
                <FieldLabel required>
                  {need === "rent_space"
                    ? "مساحت موردنیاز"
                    : seedDelivery
                      ? "مقدار بذر"
                      : "تعداد"}
                </FieldLabel>
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <Input
                    inputMode="decimal"
                    value={qty}
                    onChange={(event) => onQtyChange(event.target.value)}
                    placeholder={
                      need === "rent_space"
                        ? "مثلاً ۱۰۰۰"
                        : seedDelivery
                          ? "مقدار"
                          : "مثلاً ۵۰۰۰۰"
                    }
                    className="h-11 rounded-xl"
                  />
                  <select
                    value={need === "rent_space" ? "M2" : unit}
                    onChange={(event) => onUnitChange(event.target.value)}
                    disabled={need === "rent_space"}
                    className="h-11 min-w-[7.5rem] rounded-xl border border-input bg-background px-2.5 text-[12px] font-semibold"
                  >
                    {need === "rent_space" ? (
                      <option value="M2">متر مربع</option>
                    ) : seedDelivery ? (
                      <>
                        <option value="BAG">کیسه</option>
                        <option value="PACKET">پاکت</option>
                        <option value="SEED">دانه</option>
                        <option value="KG">کیلو</option>
                        <option value="SACK">گونی</option>
                      </>
                    ) : (
                      <>
                        <option value="PLANT">نشا</option>
                        <option value="TRAY">سینی</option>
                        <option value="POT">گلدان</option>
                      </>
                    )}
                  </select>
                </div>
                {specialtySentence ? (
                  <p className="text-[12px] leading-6 text-muted-foreground">
                    {specialtySentence}
                  </p>
                ) : null}
              </div>
            ) : null}

            {need && !isCustom ? (
              <div className="space-y-2">
                <FieldLabel required>نحوه دریافت</FieldLabel>
                {pickupAvailable || deliveryAvailable || !hasTarget ? (
                  <select
                    value={fulfillment}
                    onChange={(event) =>
                      onFulfillmentChange(
                        event.target.value as "PICKUP" | "DELIVERY",
                      )
                    }
                    className="h-11 w-full rounded-xl border border-input bg-background px-3 text-[13px] font-semibold"
                  >
                    {pickupAvailable || !hasTarget ? (
                      <option value="PICKUP">تحویل از گلخانه</option>
                    ) : null}
                    {deliveryAvailable || !hasTarget ? (
                      <option value="DELIVERY">ارسال به مقصد</option>
                    ) : null}
                  </select>
                ) : (
                  <p className="text-[12px] leading-6 text-amber-800">
                    نحوه تحویل این گلخانه مشخص نیست؛ در توضیحات بنویسید.
                  </p>
                )}
              </div>
            ) : null}

            <div className="space-y-2">
              <FieldLabel required>شرح درخواست</FieldLabel>
              <Textarea
                value={description}
                onChange={(event) => onDescriptionChange(event.target.value)}
                rows={4}
                placeholder="جزئیات نیاز، زمان‌بندی یا نکته مهم…"
                className="min-h-[6.5rem] resize-none rounded-xl text-[14px] leading-7"
              />
              {descriptionError ? (
                <p className="text-[12px] text-destructive">{descriptionError}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <FieldLabel optional>شرایط موردنظر</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {PREFERRED_OPTIONS.map(([key, label]) => {
                  const active = preferred[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        onPreferredChange({
                          ...preferred,
                          [key]: !active,
                        })
                      }
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-[12px] font-medium transition",
                        active
                          ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                          : "border-border bg-background text-muted-foreground",
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : null}

        {error ? <p className="text-[12px] text-destructive">{error}</p> : null}
      </section>

      {showDetails && !hasTarget ? (
        <section className="space-y-3">
          <div>
            <h3 className="flex items-center gap-1.5 text-[15px] font-bold text-foreground">
              <MapPin className="size-4 text-emerald-600" aria-hidden />
              مقصد تحویل <RequiredMark />
            </h3>
            <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
              استان و شهر مقصد را انتخاب کنید تا گلخانه‌های همان محدوده ببینند.
            </p>
          </div>
          <SupplyDeliveryLocationField
            label=""
            placeholder="استان و شهر مقصد"
            cityId={cityId}
            provinceId={provinceId}
            invalid={Boolean(cityError)}
            onProvinceChange={onProvinceChange}
            onCityChange={onCityChange}
          />
          {cityError ? (
            <p className="text-[12px] text-destructive">{cityError}</p>
          ) : null}
        </section>
      ) : null}

      {showCalendar && calendar ? (
        <section className="space-y-3">
          <div>
            <h3 className="flex items-center gap-1.5 text-[15px] font-bold text-foreground">
              <CalendarRange className="size-4 text-emerald-600" aria-hidden />
              {need === "rent_space" ||
              need === "custom_production" ||
              (need === "nursery" && !stockOrder)
                ? "چه زمانی؟"
                : "زمان ترجیحی"}
              {need === "rent_space" ||
              need === "custom_production" ||
              (need === "nursery" && !stockOrder) ? (
                <>
                  {" "}
                  <RequiredMark />
                </>
              ) : (
                <span className="font-normal text-muted-foreground">
                  — اختیاری
                </span>
              )}
            </h3>
            <p className="mt-1 text-[12px] leading-6 text-muted-foreground">
              {need === "rent_space"
                ? "بازه تقریبی اجاره را انتخاب کنید."
                : "روز یا بازه مدنظر را انتخاب کنید؛ زمان قطعی در پیشنهاد قیمت اعلام می‌شود."}
            </p>
          </div>
          {calendar}
        </section>
      ) : null}
    </div>
  );
};
