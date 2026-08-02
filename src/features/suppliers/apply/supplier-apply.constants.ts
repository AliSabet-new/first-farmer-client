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
  "LABORATORY",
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
  BROKER: "واسط",
  PROCESSING_PLANT: "کارخانه فرآوری",
  LABORATORY: "آزمایشگاه",
  OTHER: "سایر",
};

export const SUPPLIER_ACTIVITY_SCOPES = [
  "BUY",
  "SELL",
  "EXPORT",
  "IMPORT",
  "CONTINUOUS_SUPPLY",
  "LONG_TERM_CONTRACT",
  "CASH_PURCHASE",
  "CREDIT_PURCHASE",
] as const;

export type SupplierActivityScope = (typeof SUPPLIER_ACTIVITY_SCOPES)[number];

export const SUPPLIER_ACTIVITY_SCOPE_LABELS: Record<
  SupplierActivityScope,
  string
> = {
  BUY: "خرید",
  SELL: "فروش",
  EXPORT: "صادرات",
  IMPORT: "واردات",
  CONTINUOUS_SUPPLY: "تأمین مستمر",
  LONG_TERM_CONTRACT: "قرارداد بلندمدت",
  CASH_PURCHASE: "خرید نقدی",
  CREDIT_PURCHASE: "خرید اعتباری",
};

export const SUPPLIER_CAPACITY_UNITS = ["KG", "TON"] as const;
export type SupplierCapacityUnit = (typeof SUPPLIER_CAPACITY_UNITS)[number];
export const SUPPLIER_CAPACITY_UNIT_LABELS: Record<
  SupplierCapacityUnit,
  string
> = {
  KG: "کیلوگرم",
  TON: "تن",
};

export const SUPPLIER_CAPACITY_PERIODS = [
  "DAY",
  "WEEK",
  "MONTH",
  "YEAR",
] as const;
export type SupplierCapacityPeriod = (typeof SUPPLIER_CAPACITY_PERIODS)[number];
export const SUPPLIER_CAPACITY_PERIOD_LABELS: Record<
  SupplierCapacityPeriod,
  string
> = {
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

/** Specialty fields after apply approval — synced with supplier trust roadmap. */
export const SUPPLIER_SPECIALTY_FIELDS: Partial<
  Record<
    SupplierRole,
    Array<{ key: string; label: string; placeholder?: string }>
  >
> = {
  // FARMER: base apply info is enough — no extra specialty fields
  TRADER: [
    { key: "minOrder", label: "حداقل سفارش", placeholder: "مثلاً ۱ تن" },
    {
      key: "settlementMethod",
      label: "روش تسویه",
      placeholder: "نقدی / چک / ...",
    },
    {
      key: "longTermContract",
      label: "امکان قرارداد بلندمدت",
      placeholder: "بله / خیر / شرایط",
    },
  ],
  WHOLESALE: [
    { key: "minSaleQty", label: "حداقل مقدار فروش", placeholder: "مثلاً ۵ تن" },
    {
      key: "creditSale",
      label: "امکان فروش اعتباری",
      placeholder: "بله / خیر / شرایط",
    },
    {
      key: "cooperationTerms",
      label: "شرایط همکاری",
      placeholder: "شرایط همکاری با خریداران",
    },
  ],
  TRADING_COMPANY: [
    {
      key: "companyRegistration",
      label: "شماره ثبت شرکت",
      placeholder: "شماره ثبت",
    },
    {
      key: "commerceCard",
      label: "کارت بازرگانی",
      placeholder: "شماره یا وضعیت کارت",
    },
    {
      key: "mainTradeLines",
      label: "خطوط اصلی بازرگانی",
      placeholder: "مثلاً خشکبار، صیفی‌جات",
    },
  ],
  COLD_STORAGE: [
    {
      key: "storageCapacity",
      label: "ظرفیت نگهداری",
      placeholder: "مثلاً ۲۰۰۰ تن",
    },
    { key: "hallCount", label: "تعداد سالن", placeholder: "مثلاً ۴" },
    {
      key: "coldStorageType",
      label: "نوع سردخانه",
      placeholder: "زیرصفر / بالای صفر / ترکیبی",
    },
    {
      key: "storageTemp",
      label: "دمای نگهداری",
      placeholder: "مثلاً ۰ تا ۴ درجه",
    },
  ],
  SORTING: [
    {
      key: "sortingCapacity",
      label: "ظرفیت سورت",
      placeholder: "مثلاً ۲۰ تن در روز",
    },
    {
      key: "sortingLines",
      label: "خطوط سورت",
      placeholder: "تعداد یا نوع خطوط",
    },
    {
      key: "packagingServices",
      label: "خدمات بسته‌بندی",
      placeholder: "انواع بسته‌بندی",
    },
  ],
  MARKET_STALL: [
    {
      key: "marketName",
      label: "نام میدان",
      placeholder: "مثلاً میدان میوه و تره‌بار",
    },
    { key: "stallNumber", label: "شماره غرفه", placeholder: "مثلاً ۱۲" },
    {
      key: "workingHours",
      label: "ساعات فعالیت",
      placeholder: "مثلاً ۵ تا ۱۴",
    },
  ],
  EXPORTER: [
    {
      key: "destinationCountries",
      label: "کشورهای مقصد",
      placeholder: "مثلاً امارات، عراق، روسیه",
    },
    {
      key: "commerceCard",
      label: "کارت بازرگانی",
      placeholder: "شماره یا وضعیت کارت",
    },
    {
      key: "exportStandards",
      label: "استانداردهای صادراتی",
      placeholder: "مثلاً GlobalGAP",
    },
  ],
  BROKER: [
    {
      key: "brokerageArea",
      label: "حوزه واسطه‌گری",
      placeholder: "محصولات و مناطق",
    },
    {
      key: "commissionTerms",
      label: "شرایط کارمزد",
      placeholder: "درصد یا توافقی",
    },
    {
      key: "partnerNetwork",
      label: "شبکه طرف‌حساب‌ها",
      placeholder: "توضیح کوتاه",
    },
  ],
  PROCESSING_PLANT: [
    {
      key: "plantCapacity",
      label: "ظرفیت کارخانه",
      placeholder: "مثلاً ۵۰ تن در روز",
    },
    {
      key: "productLines",
      label: "خطوط تولید",
      placeholder: "محصولات فرآوری‌شده",
    },
    {
      key: "plantCertifications",
      label: "مجوزها و استانداردها",
      placeholder: "مثلاً بهداشت، ISO",
    },
  ],
  OTHER: [
    {
      key: "activityDescription",
      label: "شرح فعالیت",
      placeholder: "نوع فعالیت خود را توضیح دهید",
    },
    {
      key: "specialNotes",
      label: "توضیحات تکمیلی",
      placeholder: "نکات مهم برای خریداران",
    },
  ],
};

/** Optional specialty documents — roadmap L2. */
export const SPECIALTY_DOCUMENT_TYPES = [
  { key: "BUSINESS_LICENSE", label: "جواز کسب" },
  { key: "COMMERCE_CARD", label: "کارت بازرگانی" },
  { key: "OPERATING_PERMIT", label: "پروانه بهره‌برداری" },
  { key: "COLD_STORAGE_LICENSE", label: "مجوز سردخانه" },
  { key: "SORTING_LICENSE", label: "مجوز سورتینگ" },
  { key: "OTHER_DOC", label: "سایر مدارک" },
] as const;

export type SpecialtyDocumentKind =
  (typeof SPECIALTY_DOCUMENT_TYPES)[number]["key"];

/** Optional specialty images — roadmap L2. */
export const SPECIALTY_IMAGE_TYPES = [
  { key: "WAREHOUSE", label: "تصاویر انبار" },
  { key: "EQUIPMENT", label: "تصاویر تجهیزات" },
  { key: "PRODUCTS", label: "تصاویر محصولات" },
  { key: "MORE", label: "تصاویر بیشتر" },
] as const;

export type SpecialtyImageKind = (typeof SPECIALTY_IMAGE_TYPES)[number]["key"];

/** Advanced identity (L3) required + optional attachments — roadmap. */
export const IDENTITY_REQUIRED_UPLOADS = [
  { key: "ID_CARD", label: "تصویر کارت ملی", hint: "روی کارت ملی واضح باشد" },
  { key: "SELFIE", label: "تصویر سلفی", hint: "چهره واضح، بدون فیلتر" },
] as const;

export const IDENTITY_OPTIONAL_DOC_TYPES = [
  { key: "OWNERSHIP", label: "مدارک مالکیت" },
  { key: "FINANCIAL", label: "مدارک مالی" },
  { key: "LICENSES", label: "مجوزها" },
] as const;
