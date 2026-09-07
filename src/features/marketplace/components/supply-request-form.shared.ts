import type { UseFormReturn } from "react-hook-form";

import type { PriceUnit } from "@/features/businesses/types";
import { PRICE_UNIT_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import type {
  CreateMarketplaceRequestPayload,
  SupplyStack,
} from "@/features/marketplace/api/use-marketplace.api";
import {
  EQUIPMENT_ACTIVITY_CATEGORIES,
  EQUIPMENT_ACTIVITY_CATEGORY_LABELS,
  INPUTS_ACTIVITY_CATEGORIES,
  INPUTS_ACTIVITY_CATEGORY_LABELS,
} from "@/features/suppliers/apply/supplier-apply.constants";

export const QUANTITY_UNITS: Array<{ id: PriceUnit; label: string }> = [
  { id: "KG", label: PRICE_UNIT_LABELS.KG },
  { id: "TON", label: PRICE_UNIT_LABELS.TON },
  { id: "BOX", label: PRICE_UNIT_LABELS.BOX },
  { id: "BASKET", label: PRICE_UNIT_LABELS.BASKET },
  { id: "CARTON", label: PRICE_UNIT_LABELS.CARTON },
];

export const INPUTS_QUANTITY_UNITS: Array<{ id: PriceUnit; label: string }> = [
  { id: "KG", label: PRICE_UNIT_LABELS.KG },
  { id: "LITER", label: PRICE_UNIT_LABELS.LITER },
  { id: "UNIT", label: PRICE_UNIT_LABELS.UNIT },
  { id: "BOX", label: PRICE_UNIT_LABELS.BOX },
  { id: "CARTON", label: PRICE_UNIT_LABELS.CARTON },
];

export const EQUIPMENT_QUANTITY_UNITS: Array<{ id: PriceUnit; label: string }> = [
  { id: "METER", label: PRICE_UNIT_LABELS.METER },
  { id: "UNIT", label: PRICE_UNIT_LABELS.UNIT },
  { id: "KG", label: PRICE_UNIT_LABELS.KG },
  { id: "TON", label: PRICE_UNIT_LABELS.TON },
  { id: "BOX", label: PRICE_UNIT_LABELS.BOX },
  { id: "CARTON", label: PRICE_UNIT_LABELS.CARTON },
];

export const ACTIVE_DAY_PRESETS = [3, 7, 15, 30] as const;
export const CUSTOM_ACTIVE_DAYS_ID = "custom";
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export type SupplyRequestFormValues = {
  title: string;
  productType: string;
  brand: string;
  packSize: string;
  quantity?: number;
  unit: PriceUnit;
  description: string;
  activeDays?: number;
  provinceId?: number;
  cityId?: number;
};

export const createSupplyRequestDefaultValues = (
  stack: SupplyStack = "PRODUCT",
): SupplyRequestFormValues => ({
  title: "",
  productType: "",
  brand: "",
  packSize: "",
  quantity: undefined,
  unit: stack === "INPUTS" ? "KG" : stack === "EQUIPMENT" ? "UNIT" : "TON",
  description: "",
  activeDays: 7,
  provinceId: undefined,
  cityId: undefined,
});

export const supplyRequestCopy = (stack: SupplyStack) => {
  if (stack === "INPUTS") {
    return {
        pageTitle: "درخواست تامین",
        pageSubtitle:
          "درخواست خود را ثبت کنید تا تأمین‌کنندگان نهاده پیشنهاد ارسال کنند.",
        submitLabel: "ثبت درخواست تامین",
        successItemLabel: "نهاده",
        hubPath: "/inputs-suppliers",
        signinBacklink: "/inputs-suppliers/request",
        titleLabel: "نهاده مورد نیاز",
        titlePlaceholder: "مثلاً کود اوره، بذر گندم",
        titleRequired: "نهاده مورد نیاز الزامی است",
        varietyLabel: "دسته نهاده",
        varietyPlaceholder: "انتخاب دسته نهاده",
        quantityLabel: "مقدار / تعداد",
        quantityHint: "مقدار مورد نیاز برای تأمین نهاده",
        descriptionPlaceholder:
          "آنالیز یا مشخصات فنی، برند ترجیحی، زمان نیاز و شرایط پرداخت...",
        imageHint: "عکس نمونه بسته‌بندی، لیبل یا قطعه — اختیاری",
        activeDaysHint:
          "درخواست شما تا پایان این مدت برای تأمین‌کنندگان نهاده قابل مشاهده خواهد بود",
        selectedItemLabel: "نهاده انتخاب‌شده",
        followLabel:
          "این تأمین‌کننده نهاده را دنبال کن تا از موجودی و پیشنهادهای جدیدش باخبر شوم.",
        inquiryTitle: "ارسال استعلام نهاده",
        inquirySubtitle: "استعلام قیمت این نهاده",
        inquirySubmit: "ارسال استعلام نهاده",
        inquiryTemplate: (title: string) =>
          `سلام، به «${title}» نیاز دارم. لطفاً قیمت، موجودی، بسته‌بندی و شرایط تأمین را اعلام کنید.`,
        bannerTitle: "نیاز به کود، بذر یا سم دارید؟",
        bannerBody:
          "درخواست نهاده ثبت کنید تا تأمین‌کنندگان معتبر، متناسب با مشخصات شما پیشنهاد بفرستند.",
        bannerCta: "ثبت درخواست تامین",
        emptyCta: "ثبت درخواست تامین",
        directSubtitle:
          "این درخواست فقط برای این تأمین‌کننده نهاده ارسال می‌شود",
        directLock: "فقط این تأمین‌کننده می‌تواند پیشنهاد ارسال کند",
        directTo: "درخواست مستقیم نهاده به",
      };
  }
  if (stack === "EQUIPMENT") {
    return {
        pageTitle: "درخواست تأمین تجهیزات",
        pageSubtitle:
          "درخواست خود را ثبت کنید تا تأمین‌کنندگان تجهیزات پیشنهاد ارسال کنند.",
        submitLabel: "ثبت درخواست تأمین",
        successItemLabel: "تجهیزات",
        hubPath: "/equipment-suppliers",
        signinBacklink: "/equipment-suppliers/request",
        titleLabel: "تجهیزات مورد نیاز",
        titlePlaceholder: "مثلاً تراکتور ۹۰ اسب، پمپ ۵ اینچ",
        titleRequired: "تجهیزات مورد نیاز الزامی است",
        varietyLabel: "دسته تجهیزات",
        varietyPlaceholder: "انتخاب دسته تجهیزات",
        quantityLabel: "تعداد / مقدار",
        quantityHint: "تعداد یا مقدار مورد نیاز",
        descriptionPlaceholder:
          "مدل، برند ترجیحی، مشخصات فنی، زمان نیاز، نصب و شرایط پرداخت...",
        imageHint: "عکس نمونه تجهیزات یا برگه فنی — اختیاری",
        activeDaysHint:
          "درخواست شما تا پایان این مدت برای تأمین‌کنندگان تجهیزات قابل مشاهده خواهد بود",
        selectedItemLabel: "تجهیزات انتخاب‌شده",
        followLabel:
          "این تأمین‌کننده تجهیزات را دنبال کن تا از موجودی و پیشنهادهای جدیدش باخبر شوم.",
        inquiryTitle: "ارسال استعلام تجهیزات",
        inquirySubtitle: "استعلام قیمت این تجهیزات",
        inquirySubmit: "ارسال استعلام",
        inquiryTemplate: (title: string) =>
          `سلام، به «${title}» نیاز دارم. لطفاً قیمت، موجودی، مشخصات فنی و شرایط تحویل یا نصب را اعلام کنید.`,
        bannerTitle: "نیاز به تجهیزات یا ماشین‌آلات دارید؟",
        bannerBody:
          "درخواست تأمین ثبت کنید تا تأمین‌کنندگان معتبر، متناسب با نیاز شما پیشنهاد بفرستند.",
        bannerCta: "ثبت درخواست تأمین",
        emptyCta: "ثبت درخواست تأمین",
        directSubtitle:
          "این درخواست فقط برای این تأمین‌کننده تجهیزات ارسال می‌شود",
        directLock: "فقط این تأمین‌کننده می‌تواند پیشنهاد ارسال کند",
        directTo: "درخواست مستقیم تجهیزات به",
      };
  }
  return {
        pageTitle: " درخواست تامین",
        pageSubtitle:
          "درخواست خود را ثبت کنید تا تأمین‌کنندگان محصول پیشنهاد ارسال کنند.",
        submitLabel: "ثبت درخواست تأمین",
        successItemLabel: "محصول",
        hubPath: "/product-suppliers",
        signinBacklink: "/product-suppliers/request",
        titleLabel: "محصول مورد نیاز",
        titlePlaceholder: "مثلاً گوجه فرنگی درجه یک",
        titleRequired: "محصول مورد نیاز الزامی است",
        varietyLabel: "رقم/نوع محصول",
        varietyPlaceholder: "مثلاً صادراتی، گلخانه‌ای، گوجه ۸۳۲۰",
        quantityLabel: "مقدار / وزن",
        quantityHint: "مقدار مورد نیاز برای تأمین",
        descriptionPlaceholder:
          "نوع بسته‌بندی، کیفیت، اندازه، شرایط بارگیری، شرایط پرداخت و هر توضیح دیگری...",
        imageHint: "عکس نمونه محصول — اختیاری",
        activeDaysHint:
          "درخواست شما تا پایان این مدت برای تأمین‌کنندگان قابل مشاهده خواهد بود",
        selectedItemLabel: "محصول انتخاب‌شده",
        followLabel:
          "این تأمین‌کننده را دنبال کن تا از محصولات و پیشنهادهای جدیدش باخبر شوم.",
        inquiryTitle: "ارسال استعلام",
        inquirySubtitle: "استعلام قیمت این محصول",
        inquirySubmit: "ارسال استعلام",
        inquiryTemplate: (title: string) =>
          `سلام، به «${title}» علاقه‌مندم و قیمت و جزئیات بیشتر می‌خواستم. منتظر پاسخ شما هستم.`,
        bannerTitle: "نیاز به تأمین عمده دارید؟",
        bannerBody:
          "درخواست تأمین خود را ثبت کنید تا تأمین‌کنندگان معتبر اول کشاورز، متناسب با نیاز شما، پیشنهادهای خود را ارسال کنند.",
        bannerCta: "ثبت درخواست تامین",
        emptyCta: "ثبت درخواست تأمین",
        directSubtitle: "این درخواست فقط برای این تأمین‌کننده ارسال می‌شود",
        directLock: "فقط این تأمین‌کننده می‌تواند پیشنهاد ارسال کند",
        directTo: "درخواست مستقیم به",
      };
};

export const formatSupplyRequestType = (
  stack: SupplyStack | undefined,
  productType?: string | null,
) => {
  if (!productType) return null;
  if (stack === "INPUTS") {
    return (
      INPUTS_ACTIVITY_CATEGORY_LABELS[
        productType as (typeof INPUTS_ACTIVITY_CATEGORIES)[number]
      ] ?? productType
    );
  }
  if (stack === "EQUIPMENT") {
    return (
      EQUIPMENT_ACTIVITY_CATEGORY_LABELS[
        productType as (typeof EQUIPMENT_ACTIVITY_CATEGORIES)[number]
      ] ?? productType
    );
  }
  return productType;
};

type BuildPayloadInput = {
  values: SupplyRequestFormValues;
  customActiveDays: boolean;
  customActiveDaysInput: string;
  visibility: "OPEN_BID" | "DIRECT";
  targetBusinessId?: number;
  listingId?: number;
  stack: SupplyStack;
  referenceImage?: File | null;
};

export type SupplyRequestValidationResult =
  | { ok: true; payload: CreateMarketplaceRequestPayload }
  | {
      ok: false;
      fieldErrors: Partial<
        Record<keyof SupplyRequestFormValues | "activeDays", string>
      >;
    };

export const buildSupplyRequestPayload = ({
  values,
  customActiveDays,
  customActiveDaysInput,
  visibility,
  targetBusinessId,
  listingId,
  stack,
  referenceImage,
}: BuildPayloadInput): SupplyRequestValidationResult => {
  const fieldErrors: Partial<
    Record<keyof SupplyRequestFormValues | "activeDays", string>
  > = {};

  const quantity = Number(values.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    fieldErrors.quantity = "مقدار باید بیشتر از صفر باشد";
  }

  let activeDays = values.activeDays;
  if (customActiveDays) {
    const days = Number(customActiveDaysInput);
    if (!Number.isInteger(days) || days < 1 || days > 90) {
      fieldErrors.activeDays = "مدت فعال بودن باید بین ۱ تا ۹۰ روز باشد";
    } else {
      activeDays = days;
    }
  } else if (activeDays == null || activeDays < 1 || activeDays > 90) {
    fieldErrors.activeDays = "انتخاب مدت فعال بودن درخواست الزامی است";
  }

  if (values.cityId == null || !Number.isInteger(values.cityId) || values.cityId <= 0) {
    fieldErrors.cityId = "انتخاب محل تحویل الزامی است";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  const extras =
    stack === "INPUTS" || stack === "EQUIPMENT"
      ? [
          values.brand.trim() ? `برند: ${values.brand.trim()}` : null,
          values.packSize.trim()
            ? stack === "EQUIPMENT"
              ? `مشخصات: ${values.packSize.trim()}`
              : `بسته‌بندی: ${values.packSize.trim()}`
            : null,
        ].filter(Boolean)
      : [];
  const description = [values.description.trim(), extras.join(" · ")]
    .filter(Boolean)
    .join("\n");

  return {
    ok: true,
    payload: {
      title: values.title.trim(),
      productType: values.productType.trim() || undefined,
      description,
      quantity,
      unit: values.unit,
      cityId: values.cityId!,
      visibility,
      targetBusinessId: visibility === "DIRECT" ? targetBusinessId : undefined,
      listingId,
      activeDays,
      stack,
      referenceImage,
    },
  };
};

export const canSubmitSupplyRequest = (
  form: UseFormReturn<SupplyRequestFormValues>,
  options: {
    customActiveDays: boolean;
    customActiveDaysInput: string;
    isPending?: boolean;
    stack?: SupplyStack;
  },
) => {
  const title = form.watch("title") ?? "";
  const quantity = form.watch("quantity");
  const description = form.watch("description") ?? "";
  const activeDays = form.watch("activeDays");
  const cityId = form.watch("cityId");
  const qty = typeof quantity === "number" ? quantity : Number(quantity);

  return (
    title.trim().length >= 3 &&
    Number.isFinite(qty) &&
    qty > 0 &&
    cityId != null &&
    cityId > 0 &&
    description.trim().length >= 10 &&
    (options.customActiveDays
      ? Number.isInteger(Number(options.customActiveDaysInput)) &&
        Number(options.customActiveDaysInput) >= 1 &&
        Number(options.customActiveDaysInput) <= 90
      : activeDays != null && activeDays >= 1) &&
    !options.isPending
  );
};

/** Human-readable missing-field hints for the supply request form. */
export const getSupplyRequestMissingHints = (
  form: UseFormReturn<SupplyRequestFormValues>,
  options: {
    customActiveDays: boolean;
    customActiveDaysInput: string;
    stack?: SupplyStack;
  },
): string[] => {
  const copy = supplyRequestCopy(options.stack ?? "PRODUCT");
  const title = form.getValues("title") ?? "";
  const quantity = form.getValues("quantity");
  const description = form.getValues("description") ?? "";
  const activeDays = form.getValues("activeDays");
  const cityId = form.getValues("cityId");
  const qty = typeof quantity === "number" ? quantity : Number(quantity);
  const hints: string[] = [];

  if (title.trim().length < 3) hints.push(copy.titleRequired);
  if (!Number.isFinite(qty) || qty <= 0)
    hints.push("مقدار باید بیشتر از صفر باشد");
  if (cityId == null || cityId <= 0) hints.push("انتخاب محل تحویل الزامی است");
  if (description.trim().length < 10) hints.push("توضیحات حداقل ۱۰ کاراکتر");
  if (options.customActiveDays) {
    const days = Number(options.customActiveDaysInput);
    if (!Number.isInteger(days) || days < 1 || days > 90) {
      hints.push("مدت فعال بودن باید بین ۱ تا ۹۰ روز باشد");
    }
  } else if (activeDays == null || activeDays < 1) {
    hints.push("انتخاب مدت اعتبار درخواست الزامی است");
  }

  return hints;
};
