export const SUPPLIER_ROLES = [
  "FARMER",
  "TRADER",
  "WHOLESALE",
  "TRADING_COMPANY",
  "COLD_STORAGE",
  "SORTING",
  "MARKET_STALL",
  "EXPORTER",
  "BROKER",
  "PROCESSING_PLANT",
  "OTHER",
] as const;

export type SupplierRole = (typeof SUPPLIER_ROLES)[number];

export const SUPPLIER_ROLE_LABELS: Record<SupplierRole, string> = {
  FARMER: "کشاورز",
  TRADER: "تاجر",
  WHOLESALE: "فروش عمده",
  TRADING_COMPANY: "شرکت بازرگانی",
  COLD_STORAGE: "سردخانه",
  SORTING: "سورتینگ",
  MARKET_STALL: "میدان‌دار",
  EXPORTER: "صادرکننده",
  BROKER: "واسطه / دلال",
  PROCESSING_PLANT: "کارخانه فرآوری",
  OTHER: "سایر",
};

export const SUPPLIER_ACTIVITY_SCOPES = [
  "BUY",
  "SELL",
  "BUY_SELL",
  "EXPORT",
  "IMPORT",
] as const;

export type SupplierActivityScope = (typeof SUPPLIER_ACTIVITY_SCOPES)[number];

export const SUPPLIER_ACTIVITY_SCOPE_LABELS: Record<SupplierActivityScope, string> = {
  BUY: "خرید",
  SELL: "فروش",
  BUY_SELL: "خرید و فروش",
  EXPORT: "صادرات",
  IMPORT: "واردات",
};

export const SUPPLIER_CAPACITY_UNITS = ["KG", "TON"] as const;
export type SupplierCapacityUnit = (typeof SUPPLIER_CAPACITY_UNITS)[number];
export const SUPPLIER_CAPACITY_UNIT_LABELS: Record<SupplierCapacityUnit, string> = {
  KG: "کیلوگرم",
  TON: "تن",
};

export const SUPPLIER_CAPACITY_PERIODS = ["DAY", "WEEK", "MONTH", "YEAR"] as const;
export type SupplierCapacityPeriod = (typeof SUPPLIER_CAPACITY_PERIODS)[number];
export const SUPPLIER_CAPACITY_PERIOD_LABELS: Record<SupplierCapacityPeriod, string> = {
  DAY: "روز",
  WEEK: "هفته",
  MONTH: "ماه",
  YEAR: "سال",
};

export const SUPPLIER_OFFERED_SERVICE_OPTIONS = [
  "ارسال سراسری",
  "بسته‌بندی",
  "سورتینگ",
  "بارگیری",
  "انبارداری",
  "صادرات",
  "سایر",
] as const;

/** Specialty fields shown after admin approval, keyed by role. */
export const SUPPLIER_SPECIALTY_FIELDS: Partial<
  Record<SupplierRole, Array<{ key: string; label: string; placeholder?: string }>>
> = {
  TRADER: [
    { key: "minOrder", label: "حداقل سفارش", placeholder: "مثلاً ۱ تن" },
    { key: "settlementMethod", label: "روش تسویه", placeholder: "نقدی / چک / ..." },
    { key: "longTermContract", label: "امکان قرارداد بلندمدت", placeholder: "بله / خیر / شرایط" },
  ],
  EXPORTER: [
    { key: "destinationCountries", label: "کشورهای مقصد" },
    { key: "commerceCard", label: "کارت بازرگانی" },
    { key: "exportStandards", label: "استانداردهای صادراتی" },
  ],
  COLD_STORAGE: [
    { key: "storageCapacity", label: "ظرفیت نگهداری" },
    { key: "hallCount", label: "تعداد سالن" },
    { key: "coldStorageType", label: "نوع سردخانه" },
    { key: "storageTemp", label: "دمای نگهداری" },
  ],
  SORTING: [
    { key: "sortingCapacity", label: "ظرفیت سورت" },
    { key: "sortingLines", label: "خطوط سورت" },
    { key: "packagingServices", label: "خدمات بسته‌بندی" },
  ],
  WHOLESALE: [
    { key: "minSaleQty", label: "حداقل مقدار فروش" },
    { key: "creditSale", label: "امکان فروش اعتباری" },
    { key: "cooperationTerms", label: "شرایط همکاری" },
  ],
  MARKET_STALL: [
    { key: "marketName", label: "نام میدان" },
    { key: "stallNumber", label: "شماره غرفه" },
    { key: "workingHours", label: "ساعات فعالیت" },
  ],
};
