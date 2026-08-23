export const PRODUCT_SUPPLIER_ROLES = [
  "FARMER",
  "TRADER",
  "COLD_STORAGE",
  "PACKHOUSE",
  "EXPORTER",
  "OTHER",
] as const;

export type ProductSupplierRole = (typeof PRODUCT_SUPPLIER_ROLES)[number];

export const PRODUCT_SUPPLIER_ROLE_LABELS: Record<ProductSupplierRole, string> = {
  FARMER: "کشاورز / تولیدکننده",
  TRADER: "تاجر",
  COLD_STORAGE: "سردخانه",
  PACKHOUSE: "سورتینگ و بسته‌بندی",
  EXPORTER: "صادرکننده",
  OTHER: "سایر",
};

export const PRODUCT_SUPPLIER_ROLE_GROUPS: Array<{
  title: string;
  roles: ProductSupplierRole[];
}> = [
  { title: "تجارت و تأمین", roles: ["TRADER", "EXPORTER"] },
  { title: "تولید و فرآوری", roles: ["FARMER", "PACKHOUSE"] },
  { title: "خدمات و زیرساخت", roles: ["COLD_STORAGE", "OTHER"] },
];

export const INPUTS_SUPPLIER_ROLES = [
  "MANUFACTURER",
  "IMPORTER",
  "DISTRIBUTOR",
  "WHOLESALER",
  "RETAILER",
  "AGENT",
  "OTHER",
] as const;

export type InputsSupplierRole = (typeof INPUTS_SUPPLIER_ROLES)[number];

export const INPUTS_SUPPLIER_ROLE_LABELS: Record<InputsSupplierRole, string> = {
  MANUFACTURER: "تولیدکننده",
  IMPORTER: "واردکننده",
  DISTRIBUTOR: "توزیع‌کننده",
  WHOLESALER: "عمده‌فروش",
  RETAILER: "خرده‌فروش",
  AGENT: "نماینده",
  OTHER: "سایر",
};

export const INPUTS_SUPPLIER_ROLE_GROUPS: Array<{
  title: string;
  roles: InputsSupplierRole[];
}> = [
  {
    title: "تولید و واردات",
    roles: ["MANUFACTURER", "IMPORTER"],
  },
  {
    title: "توزیع و فروش",
    roles: ["DISTRIBUTOR", "WHOLESALER", "RETAILER", "AGENT", "OTHER"],
  },
];

export const INPUTS_ACTIVITY_CATEGORIES = [
  "FERTILIZER",
  "SEED",
  "CROP_PROTECTION",
  "IRRIGATION",
  "GREENHOUSE",
  "MACHINERY",
  "TOOLS",
  "SPARE_PARTS",
] as const;

export type InputsActivityCategory = (typeof INPUTS_ACTIVITY_CATEGORIES)[number];

export const INPUTS_ACTIVITY_CATEGORY_LABELS: Record<InputsActivityCategory, string> = {
  FERTILIZER: "کود",
  SEED: "بذر",
  CROP_PROTECTION: "سم و گیاه‌پزشکی",
  IRRIGATION: "آبیاری",
  GREENHOUSE: "گلخانه",
  MACHINERY: "ماشین‌آلات",
  TOOLS: "ابزار",
  SPARE_PARTS: "قطعات یدکی",
};

export const SUPPLIER_ROLES = [
  "FARMER",
  "TRADER",
  "WHOLESALE",
  "TRADING_COMPANY",
  "DISTRIBUTOR",
  "BROKER",
  "EXPORTER",
  "IMPORTER",
  "COLD_STORAGE",
  "SORTING",
  "MARKET_STALL",
  "PROCESSING_PLANT",
  "LABORATORY",
  "OTHER",
] as const;

export type SupplierRole = (typeof SUPPLIER_ROLES)[number];

export const SUPPLIER_ROLE_LABELS: Record<string, string> = {
  FARMER: "کشاورز / تولیدکننده",
  TRADER: "تاجر",
  WHOLESALE: "عمده‌فروش",
  TRADING_COMPANY: "شرکت بازرگانی",
  DISTRIBUTOR: "تأمین‌کننده / توزیع‌کننده",
  BROKER: "واسط تجاری",
  EXPORTER: "صادرکننده",
  IMPORTER: "واردکننده",
  COLD_STORAGE: "سردخانه",
  SORTING: "سورتینگ و بسته‌بندی",
  PACKHOUSE: "سورتینگ و بسته‌بندی",
  MARKET_STALL: "میدان‌دار",
  PROCESSING_PLANT: "کارخانه فرآوری",
  LABORATORY: "آزمایشگاه",
  MANUFACTURER: "تولیدکننده",
  WHOLESALER: "عمده‌فروش",
  RETAILER: "خرده‌فروش",
  AGENT: "نماینده",
  OTHER: "سایر",
};

export const SUPPLIER_ROLE_GROUPS: Array<{
  title: string;
  roles: SupplierRole[];
}> = [
  {
    title: "تجارت و تأمین",
    roles: [
      "TRADER",
      "WHOLESALE",
      "TRADING_COMPANY",
      "DISTRIBUTOR",
      "BROKER",
      "EXPORTER",
      "IMPORTER",
    ],
  },
  {
    title: "تولید و فرآوری",
    roles: ["FARMER", "PROCESSING_PLANT"],
  },
  {
    title: "خدمات و زیرساخت",
    roles: ["COLD_STORAGE", "SORTING", "MARKET_STALL", "LABORATORY", "OTHER"],
  },
];

export const SUPPLIER_TRANSACTION_TYPES = ["BUY", "SELL", "EXPORT", "IMPORT"] as const;
export type SupplierTransactionType = (typeof SUPPLIER_TRANSACTION_TYPES)[number];

export const SUPPLIER_TRANSACTION_TYPE_LABELS: Record<SupplierTransactionType, string> = {
  BUY: "خرید محصولات",
  SELL: "فروش محصولات",
  EXPORT: "صادرات",
  IMPORT: "واردات",
};

export const INPUTS_SUPPLIER_TRANSACTION_TYPES = ["WHOLESALE", "RETAIL", "BOTH"] as const;
export type InputsSupplierTransactionType = (typeof INPUTS_SUPPLIER_TRANSACTION_TYPES)[number];

export const INPUTS_SUPPLIER_TRANSACTION_TYPE_LABELS: Record<
  InputsSupplierTransactionType,
  string
> = {
  WHOLESALE: "عمده",
  RETAIL: "خرده",
  BOTH: "هردو",
};

export type AnySupplierTransactionType = SupplierTransactionType | InputsSupplierTransactionType;

export const ALL_SUPPLIER_TRANSACTION_TYPE_LABELS: Record<string, string> = {
  ...SUPPLIER_TRANSACTION_TYPE_LABELS,
  ...INPUTS_SUPPLIER_TRANSACTION_TYPE_LABELS,
};

export const getSupplierTransactionTypes = (kind: "PRODUCT" | "INPUTS") =>
  kind === "INPUTS" ? INPUTS_SUPPLIER_TRANSACTION_TYPES : SUPPLIER_TRANSACTION_TYPES;

export const SUPPLIER_COOPERATION_TYPES = [
  "CONTINUOUS_SUPPLY",
  "LONG_TERM_CONTRACT",
  "SPOT_TRANSACTION",
] as const;
export type SupplierCooperationType = (typeof SUPPLIER_COOPERATION_TYPES)[number];

export const SUPPLIER_COOPERATION_TYPE_LABELS: Record<SupplierCooperationType, string> = {
  CONTINUOUS_SUPPLY: "تأمین مستمر",
  LONG_TERM_CONTRACT: "قرارداد بلندمدت",
  SPOT_TRANSACTION: "معاملات موردی",
};

export const SUPPLIER_PAYMENT_TERMS = ["CASH", "CREDIT", "NEGOTIABLE"] as const;
export type SupplierPaymentTerm = (typeof SUPPLIER_PAYMENT_TERMS)[number];

export const SUPPLIER_PAYMENT_TERM_LABELS: Record<SupplierPaymentTerm, string> = {
  CASH: "نقدی",
  CREDIT: "اعتباری",
  NEGOTIABLE: "قابل مذاکره",
};

export const SUPPLIER_ACTIVITY_SCOPES = [
  ...SUPPLIER_TRANSACTION_TYPES,
  ...INPUTS_SUPPLIER_TRANSACTION_TYPES,
  ...SUPPLIER_COOPERATION_TYPES,
  ...SUPPLIER_PAYMENT_TERMS,
  "CASH_PURCHASE",
  "CREDIT_PURCHASE",
] as const;

export type SupplierActivityScope = (typeof SUPPLIER_ACTIVITY_SCOPES)[number];

const LEGACY_SCOPE_ALIASES: Record<string, SupplierActivityScope> = {
  CASH_PURCHASE: "CASH",
  CREDIT_PURCHASE: "CREDIT",
};

const TRANSACTION_SET = new Set<string>([
  ...SUPPLIER_TRANSACTION_TYPES,
  ...INPUTS_SUPPLIER_TRANSACTION_TYPES,
]);
const COOPERATION_SET = new Set<string>(SUPPLIER_COOPERATION_TYPES);
const PAYMENT_SET = new Set<string>(SUPPLIER_PAYMENT_TERMS);

export const SUPPLIER_ACTIVITY_SCOPE_LABELS: Record<SupplierActivityScope, string> = {
  BUY: SUPPLIER_TRANSACTION_TYPE_LABELS.BUY,
  SELL: SUPPLIER_TRANSACTION_TYPE_LABELS.SELL,
  EXPORT: SUPPLIER_TRANSACTION_TYPE_LABELS.EXPORT,
  IMPORT: SUPPLIER_TRANSACTION_TYPE_LABELS.IMPORT,
  WHOLESALE: INPUTS_SUPPLIER_TRANSACTION_TYPE_LABELS.WHOLESALE,
  RETAIL: INPUTS_SUPPLIER_TRANSACTION_TYPE_LABELS.RETAIL,
  BOTH: INPUTS_SUPPLIER_TRANSACTION_TYPE_LABELS.BOTH,
  CONTINUOUS_SUPPLY: SUPPLIER_COOPERATION_TYPE_LABELS.CONTINUOUS_SUPPLY,
  LONG_TERM_CONTRACT: SUPPLIER_COOPERATION_TYPE_LABELS.LONG_TERM_CONTRACT,
  SPOT_TRANSACTION: SUPPLIER_COOPERATION_TYPE_LABELS.SPOT_TRANSACTION,
  CASH: SUPPLIER_PAYMENT_TERM_LABELS.CASH,
  CREDIT: SUPPLIER_PAYMENT_TERM_LABELS.CREDIT,
  NEGOTIABLE: SUPPLIER_PAYMENT_TERM_LABELS.NEGOTIABLE,
  CASH_PURCHASE: SUPPLIER_PAYMENT_TERM_LABELS.CASH,
  CREDIT_PURCHASE: SUPPLIER_PAYMENT_TERM_LABELS.CREDIT,
};

export const normalizeActivityScope = (value: string): SupplierActivityScope | null => {
  const aliased = LEGACY_SCOPE_ALIASES[value] ?? value;
  return (SUPPLIER_ACTIVITY_SCOPES as readonly string[]).includes(aliased)
    ? (aliased as SupplierActivityScope)
    : null;
};

export const parseActivityScopes = (values: string[]): SupplierActivityScope[] => {
  const seen = new Set<string>();
  const result: SupplierActivityScope[] = [];

  for (const value of values) {
    const normalized = normalizeActivityScope(value);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(normalized);
  }

  return result;
};

export const splitActivityScopes = (scopes: SupplierActivityScope[]) => ({
  transactionTypes: scopes.filter((scope): scope is AnySupplierTransactionType =>
    TRANSACTION_SET.has(scope),
  ),
  cooperationTypes: scopes.filter((scope): scope is SupplierCooperationType =>
    COOPERATION_SET.has(scope),
  ),
  paymentTerms: scopes.filter((scope): scope is SupplierPaymentTerm => PAYMENT_SET.has(scope)),
});

export const mergeActivityScopes = (input: {
  transactionTypes?: AnySupplierTransactionType[];
  cooperationTypes?: SupplierCooperationType[];
  paymentTerms?: SupplierPaymentTerm[];
}) => [
  ...(input.transactionTypes ?? []),
  ...(input.cooperationTypes ?? []),
  ...(input.paymentTerms ?? []),
];

export const labelActivityScopeList = (scopes: string[]) =>
  parseActivityScopes(scopes)
    .map((scope) => SUPPLIER_ACTIVITY_SCOPE_LABELS[scope] ?? scope)
    .join("، ");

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
  DISTRIBUTOR: [
    {
      key: "distributionCoverage",
      label: "محدوده توزیع",
      placeholder: "مناطق تحت پوشش",
    },
    {
      key: "minOrder",
      label: "حداقل سفارش",
      placeholder: "مثلاً ۱ تن",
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
  IMPORTER: [
    {
      key: "sourceCountries",
      label: "کشورهای مبدأ",
      placeholder: "مثلاً ترکیه، هند",
    },
    {
      key: "importProducts",
      label: "محصولات وارداتی",
      placeholder: "مثلاً میوه‌های استوایی",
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
