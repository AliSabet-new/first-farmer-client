/**
 * PRODUCT apply «نوع فعالیت» options.
 * IMPORTANT: Do not change these values/labels unless the product owner explicitly asks.
 * Kept in sync with SUPPLIER_ROLES / SUPPLIER_ROLE_GROUPS / SUPPLIER_ROLE_LABELS below.
 */
export const PRODUCT_SUPPLIER_ROLES = [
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
  "AGRICULTURAL_COOPERATIVE",
  "OTHER",
] as const;

export type ProductSupplierRole = (typeof PRODUCT_SUPPLIER_ROLES)[number];

export const PRODUCT_SUPPLIER_ROLE_LABELS: Record<ProductSupplierRole, string> =
  {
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
    MARKET_STALL: "میدان‌دار",
    PROCESSING_PLANT: "کارخانه فرآوری",
    AGRICULTURAL_COOPERATIVE: "تعاونی کشاورزی",
    OTHER: "سایر",
  };

export const PRODUCT_SUPPLIER_ROLE_GROUPS: Array<{
  title: string;
  roles: ProductSupplierRole[];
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
    roles: [
      "COLD_STORAGE",
      "SORTING",
      "MARKET_STALL",
      "AGRICULTURAL_COOPERATIVE",
      "OTHER",
    ],
  },
];

export const INPUTS_SUPPLIER_ROLES = [
  "MANUFACTURER",
  "IMPORTER",
  "DISTRIBUTOR",
  "WHOLESALER",
  "RETAILER",
  "AGENT",
  "COOPERATIVE",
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
  COOPERATIVE: "تعاونی کشاورزی",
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
  {
    title: "خدمات و زیرساخت",
    roles: ["COOPERATIVE"],
  },
];

export const INPUTS_ACTIVITY_CATEGORIES = [
  "CROP_PROTECTION",
  "FERTILIZER",
  "SEED",
  "SEEDLING",
  "SUBSTRATE",
  "GROWTH_REGULATOR",
  "SPECIALTY",
] as const;

export type InputsActivityCategory =
  (typeof INPUTS_ACTIVITY_CATEGORIES)[number];

export const INPUTS_ACTIVITY_CATEGORY_LABELS: Record<
  InputsActivityCategory,
  string
> = {
  CROP_PROTECTION: "سموم و محصولات حفاظت گیاه",
  FERTILIZER: "کود و محصولات تغذیه گیاه",
  SEED: "بذر و مواد تکثیر",
  SEEDLING: "نهال و نشا",
  SUBSTRATE: "بسترهای کشت و اصلاح‌کننده‌های خاک",
  GROWTH_REGULATOR: "تنظیم‌کننده‌ها و محرک‌های رشد گیاه",
  SPECIALTY: "مواد و محصولات تخصصی کشاورزی",
};

export const EQUIPMENT_SUPPLIER_ROLES = [
  "MANUFACTURER",
  "IMPORTER",
  "DISTRIBUTOR",
  "WHOLESALER",
  "RETAILER",
  "AGENT",
  "COOPERATIVE",
  "INSTALLER",
  "RENTAL_PROVIDER",
  "MAINTENANCE",
  "OTHER",
] as const;

export type EquipmentSupplierRole = (typeof EQUIPMENT_SUPPLIER_ROLES)[number];

export const EQUIPMENT_SUPPLIER_ROLE_LABELS: Record<
  EquipmentSupplierRole,
  string
> = {
  MANUFACTURER: "تولیدکننده",
  IMPORTER: "واردکننده",
  DISTRIBUTOR: "توزیع‌کننده",
  WHOLESALER: "عمده‌فروش",
  RETAILER: "خرده‌فروش",
  AGENT: "نماینده",
  COOPERATIVE: "تعاونی کشاورزی",
  INSTALLER: "نصب و راه‌اندازی",
  RENTAL_PROVIDER: "اجاره‌دهنده",
  MAINTENANCE: "تعمیر و نگهداری",
  OTHER: "سایر",
};

export const EQUIPMENT_SUPPLIER_ROLE_GROUPS: Array<{
  title: string;
  roles: EquipmentSupplierRole[];
}> = [
  {
    title: "تولید و واردات",
    roles: ["MANUFACTURER", "IMPORTER"],
  },
  {
    title: "توزیع و فروش",
    roles: ["DISTRIBUTOR", "WHOLESALER", "RETAILER", "AGENT"],
  },
  {
    title: "خدمات تخصصی",
    roles: ["INSTALLER", "RENTAL_PROVIDER", "MAINTENANCE", "COOPERATIVE", "OTHER"],
  },
];

export const EQUIPMENT_ACTIVITY_CATEGORIES = [
  "PLASTIC_PIPES",
  "IRRIGATION_PUMPS",
  "VALVES_FITTINGS",
  "DRIP_SPRINKLER",
  "IRRIGATION_CONTROL",
  "TRACTOR",
  "TRACTOR_IMPLEMENTS",
  "SPRAYER",
  "HARVESTER",
  "PROCESSING_LINE",
  "GREENHOUSE_STRUCTURE",
  "GREENHOUSE_EQUIPMENT",
  "NET_SHADE",
  "GREENHOUSE_NYLON",
  "COVERING_FILM",
  "MULCH_FILM",
  "HAND_TOOLS",
  "SPARE_PARTS",
  "TIRES_TRACKS",
  "STORAGE_SILO",
  "SPECIALTY",
] as const;

export type EquipmentActivityCategory =
  (typeof EQUIPMENT_ACTIVITY_CATEGORIES)[number];

export const EQUIPMENT_ACTIVITY_CATEGORY_LABELS: Record<
  EquipmentActivityCategory,
  string
> = {
  PLASTIC_PIPES: "لوله و نوار و اتصالات آبیاری",
  IRRIGATION_PUMPS: "پمپ و موتور پمپ آبیاری",
  VALVES_FITTINGS: "شیرآلات و اتصالات",
  DRIP_SPRINKLER: "قطره‌ای و بارانی",
  IRRIGATION_CONTROL: "کنترل و اتوماسیون آبیاری",
  TRACTOR: "تراکتور و کشنده",
  TRACTOR_IMPLEMENTS: "ادوات و اتصالات تراکتور",
  SPRAYER: "سم‌پاش و پاشش",
  HARVESTER: "ماشین برداشت",
  PROCESSING_LINE: "خط فرآوری و پس از برداشت",
  GREENHOUSE_STRUCTURE: "سازه گلخانه",
  GREENHOUSE_EQUIPMENT: "تجهیزات گلخانه",
  NET_SHADE: "شبکه و سایبان",
  GREENHOUSE_NYLON: "نایلون گلخانه",
  COVERING_FILM: "پلاستیک پوششی",
  MULCH_FILM: "پلاستیک مالچ",
  HAND_TOOLS: "ابزار و دستگاه کوچک",
  SPARE_PARTS: "قطعات یدکی",
  TIRES_TRACKS: "لاستیک و زنجیر",
  STORAGE_SILO: "انبار و سیلو",
  SPECIALTY: "تجهیزات تخصصی",
};

export const EQUIPMENT_ACTIVITY_CATEGORY_GROUPS: Array<{
  title: string;
  categories: EquipmentActivityCategory[];
}> = [
  {
    title: "آبیاری و لوله",
    categories: [
      "PLASTIC_PIPES",
      "IRRIGATION_PUMPS",
      "VALVES_FITTINGS",
      "DRIP_SPRINKLER",
      "IRRIGATION_CONTROL",
    ],
  },
  {
    title: "ماشین‌آلات",
    categories: [
      "TRACTOR",
      "TRACTOR_IMPLEMENTS",
      "SPRAYER",
      "HARVESTER",
      "PROCESSING_LINE",
    ],
  },
  {
    title: "گلخانه و سایبان",
    categories: ["GREENHOUSE_STRUCTURE", "GREENHOUSE_EQUIPMENT", "NET_SHADE"],
  },
  {
    title: "پوشش‌های پلاستیکی",
    categories: ["GREENHOUSE_NYLON", "COVERING_FILM", "MULCH_FILM"],
  },
  {
    title: "ابزار و قطعات",
    categories: [
      "HAND_TOOLS",
      "SPARE_PARTS",
      "TIRES_TRACKS",
      "STORAGE_SILO",
      "SPECIALTY",
    ],
  },
];

/** Optional specialty brand on apply step (stored as `interestTags` on the server). */
export const SUPPLIER_APPLY_SPECIALTY_BRAND_COPY = {
  INPUTS: {
    label: "برند تخصصی",
    placeholder: "مثلاً بایرن، سینجنتا",
    hint: "اختیاری — برند یا نوع نهاده‌ای که تأمین می‌کنید",
    reviewLabel: "برند تخصصی",
  },
  EQUIPMENT: {
    label: "برند تخصصی تجهیزات",
    placeholder: "مثلاً جان دیر، کوبوتا، مسیو فرگوسن",
    hint: "اختیاری — برند یا سازنده ماشین‌آلات و تجهیزاتی که عرضه یا خدمات می‌دهید",
    reviewLabel: "برند تخصصی تجهیزات",
  },
} as const;

/** Legacy inputs categories — display only for existing applications/listings. */
export const LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS: Record<string, string> = {
  IRRIGATION: "آبیاری",
  GREENHOUSE: "گلخانه",
  MACHINERY: "ماشین‌آلات",
  TOOLS: "ابزار کشاورزی",
  SPARE_PARTS: "قطعات و لوازم",
  ANIMAL_FEED: "خوراک دام",
};

/** PRODUCT apply «حوزه فعالیت» — fixed list from product owner. */
export const PRODUCT_ACTIVITY_CATEGORIES = [
  "FRUIT",
  "VEGETABLES",
  "MELONS",
  "PULSES",
  "GRAINS",
  "DRIED_NUTS",
] as const;

export type ProductActivityCategory =
  (typeof PRODUCT_ACTIVITY_CATEGORIES)[number];

export const PRODUCT_ACTIVITY_CATEGORY_LABELS: Record<
  ProductActivityCategory,
  string
> = {
  FRUIT: "میوه",
  VEGETABLES: "سبزی و صیفی",
  MELONS: "محصولات جالیزی",
  PULSES: "حبوبات",
  GRAINS: "غلات",
  DRIED_NUTS: "خشکبار",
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
  "AGRICULTURAL_COOPERATIVE",
  "LABORATORY",
  "OTHER",
] as const;

export type SupplierRole = (typeof SUPPLIER_ROLES)[number];

/** Alias of PRODUCT labels — do not diverge. */
export const SUPPLIER_ROLE_LABELS: Record<string, string> = {
  ...PRODUCT_SUPPLIER_ROLE_LABELS,
  PACKHOUSE: "سورتینگ و بسته‌بندی",
  LABORATORY: "آزمایشگاه",
  MANUFACTURER: "تولیدکننده",
  WHOLESALER: "عمده‌فروش",
  RETAILER: "خرده‌فروش",
  AGENT: "نماینده",
  COOPERATIVE: "تعاونی کشاورزی",
};

/** Legacy stored codes → current selectable roles. PACKHOUSE is SORTING. */
const SUPPLIER_ROLE_ALIASES: Record<string, string> = {
  PACKHOUSE: "SORTING",
};

export const normalizeSupplierRole = (role: string): string =>
  SUPPLIER_ROLE_ALIASES[role] ?? role;

/** Normalize + dedupe role codes (PACKHOUSE → SORTING). */
export const normalizeSupplierRoles = (roles: readonly string[]): string[] => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const role of roles) {
    const normalized = normalizeSupplierRole(role);
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    out.push(normalized);
  }
  return out;
};

export const labelSupplierRole = (role: string): string => {
  const normalized = normalizeSupplierRole(role);
  return (
    SUPPLIER_ROLE_LABELS[normalized] ?? SUPPLIER_ROLE_LABELS[role] ?? "سایر"
  );
};

export const labelSupplierRoles = (
  roles: readonly string[],
  separator = "، ",
) => {
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const role of roles) {
    const label = labelSupplierRole(role);
    if (seen.has(label)) continue;
    seen.add(label);
    labels.push(label);
  }
  return labels.join(separator);
};

export const SUPPLIER_ROLE_GROUPS: Array<{
  title: string;
  roles: ProductSupplierRole[];
}> = PRODUCT_SUPPLIER_ROLE_GROUPS;
/**
 * نوع معامله — do not change unless product owner asks.
 * Values: خرید / فروش / هردو
 */
export const SUPPLIER_TRANSACTION_TYPES = ["BUY", "SELL", "BOTH"] as const;
export type SupplierTransactionType =
  (typeof SUPPLIER_TRANSACTION_TYPES)[number];

export const SUPPLIER_TRANSACTION_TYPE_LABELS: Record<
  SupplierTransactionType,
  string
> = {
  BUY: "خرید",
  SELL: "فروش",
  BOTH: "هردو",
};

/** Same options for INPUTS apply (خرید / فروش / هردو). */
export const INPUTS_SUPPLIER_TRANSACTION_TYPES = SUPPLIER_TRANSACTION_TYPES;
export type InputsSupplierTransactionType = SupplierTransactionType;

export const INPUTS_SUPPLIER_TRANSACTION_TYPE_LABELS =
  SUPPLIER_TRANSACTION_TYPE_LABELS;

export type AnySupplierTransactionType = SupplierTransactionType;

/** Labels for UI + legacy stored values (EXPORT/IMPORT/WHOLESALE/RETAIL). */
export const ALL_SUPPLIER_TRANSACTION_TYPE_LABELS: Record<string, string> = {
  ...SUPPLIER_TRANSACTION_TYPE_LABELS,
  EXPORT: "صادرات",
  IMPORT: "واردات",
  WHOLESALE: "عمده",
  RETAIL: "خرده",
};

export const getSupplierTransactionTypes = (_kind: "PRODUCT" | "INPUTS") =>
  SUPPLIER_TRANSACTION_TYPES;

export const SUPPLIER_COOPERATION_TYPES = [
  "SPOT_SALE",
  "CONTINUOUS_SUPPLY",
  "LONG_TERM_COOPERATION",
  "CUSTOM_SUPPLY",
  "SUPPLY_CONTRACT",
] as const;
export type SupplierCooperationType =
  (typeof SUPPLIER_COOPERATION_TYPES)[number];

export const SUPPLIER_COOPERATION_TYPE_LABELS: Record<string, string> = {
  SPOT_SALE: "فروش موردی",
  CONTINUOUS_SUPPLY: "تأمین مستمر",
  LONG_TERM_COOPERATION: "همکاری بلندمدت",
  CUSTOM_SUPPLY: "تأمین سفارشی",
  SUPPLY_CONTRACT: "سفارش تأمین",
  // legacy stored values
  SPOT_TRANSACTION: "فروش موردی",
  LONG_TERM_CONTRACT: "همکاری بلندمدت",
};

export const SUPPLIER_PAYMENT_TERMS = [
  "FULL_AT_TRADE",
  "ADVANCE_AND_SETTLEMENT",
  "ON_DELIVERY",
  "DEFERRED",
  "NEGOTIABLE",
] as const;
export type SupplierPaymentTerm = (typeof SUPPLIER_PAYMENT_TERMS)[number];

export const SUPPLIER_PAYMENT_TERM_LABELS: Record<string, string> = {
  FULL_AT_TRADE: "پرداخت کامل هنگام معامله",
  ADVANCE_AND_SETTLEMENT: "پیش‌پرداخت + تسویه",
  ON_DELIVERY: "پرداخت هنگام تحویل",
  DEFERRED: "پرداخت مدت‌دار",
  NEGOTIABLE: "توافقی",
  // legacy stored values
  CASH: "پرداخت کامل هنگام معامله",
  CREDIT: "پرداخت مدت‌دار",
};

export const SUPPLIER_ACTIVITY_SCOPES = [
  ...SUPPLIER_TRANSACTION_TYPES,
  ...SUPPLIER_COOPERATION_TYPES,
  ...SUPPLIER_PAYMENT_TERMS,
  "CASH_PURCHASE",
  "CREDIT_PURCHASE",
  // legacy stored scopes (display / parse only)
  "EXPORT",
  "IMPORT",
  "WHOLESALE",
  "RETAIL",
  "CASH",
  "CREDIT",
  "SPOT_TRANSACTION",
  "LONG_TERM_CONTRACT",
] as const;

export type SupplierActivityScope = (typeof SUPPLIER_ACTIVITY_SCOPES)[number];

const LEGACY_SCOPE_ALIASES: Record<string, SupplierActivityScope> = {
  CASH_PURCHASE: "FULL_AT_TRADE",
  CREDIT_PURCHASE: "DEFERRED",
  CASH: "FULL_AT_TRADE",
  CREDIT: "DEFERRED",
  WHOLESALE: "BUY",
  RETAIL: "SELL",
  SPOT_TRANSACTION: "SPOT_SALE",
  LONG_TERM_CONTRACT: "LONG_TERM_COOPERATION",
};

const TRANSACTION_SET = new Set<string>(SUPPLIER_TRANSACTION_TYPES);
const COOPERATION_SET = new Set<string>(SUPPLIER_COOPERATION_TYPES);
const PAYMENT_SET = new Set<string>(SUPPLIER_PAYMENT_TERMS);

export const SUPPLIER_ACTIVITY_SCOPE_LABELS: Record<string, string> = {
  BUY: SUPPLIER_TRANSACTION_TYPE_LABELS.BUY,
  SELL: SUPPLIER_TRANSACTION_TYPE_LABELS.SELL,
  BOTH: SUPPLIER_TRANSACTION_TYPE_LABELS.BOTH,
  EXPORT: "صادرات",
  IMPORT: "واردات",
  WHOLESALE: "عمده",
  RETAIL: "خرده",
  SPOT_SALE: SUPPLIER_COOPERATION_TYPE_LABELS.SPOT_SALE,
  CONTINUOUS_SUPPLY: SUPPLIER_COOPERATION_TYPE_LABELS.CONTINUOUS_SUPPLY,
  LONG_TERM_COOPERATION: SUPPLIER_COOPERATION_TYPE_LABELS.LONG_TERM_COOPERATION,
  CUSTOM_SUPPLY: SUPPLIER_COOPERATION_TYPE_LABELS.CUSTOM_SUPPLY,
  SUPPLY_CONTRACT: SUPPLIER_COOPERATION_TYPE_LABELS.SUPPLY_CONTRACT,
  SPOT_TRANSACTION: SUPPLIER_COOPERATION_TYPE_LABELS.SPOT_TRANSACTION,
  LONG_TERM_CONTRACT: SUPPLIER_COOPERATION_TYPE_LABELS.LONG_TERM_CONTRACT,
  FULL_AT_TRADE: SUPPLIER_PAYMENT_TERM_LABELS.FULL_AT_TRADE,
  ADVANCE_AND_SETTLEMENT: SUPPLIER_PAYMENT_TERM_LABELS.ADVANCE_AND_SETTLEMENT,
  ON_DELIVERY: SUPPLIER_PAYMENT_TERM_LABELS.ON_DELIVERY,
  DEFERRED: SUPPLIER_PAYMENT_TERM_LABELS.DEFERRED,
  NEGOTIABLE: SUPPLIER_PAYMENT_TERM_LABELS.NEGOTIABLE,
  CASH: SUPPLIER_PAYMENT_TERM_LABELS.CASH,
  CREDIT: SUPPLIER_PAYMENT_TERM_LABELS.CREDIT,
  CASH_PURCHASE: SUPPLIER_PAYMENT_TERM_LABELS.FULL_AT_TRADE,
  CREDIT_PURCHASE: SUPPLIER_PAYMENT_TERM_LABELS.DEFERRED,
};

export const normalizeActivityScope = (
  value: string,
): SupplierActivityScope | null => {
  const aliased = LEGACY_SCOPE_ALIASES[value] ?? value;
  return (SUPPLIER_ACTIVITY_SCOPES as readonly string[]).includes(aliased)
    ? (aliased as SupplierActivityScope)
    : null;
};

export const parseActivityScopes = (
  values: string[],
): SupplierActivityScope[] => {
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
  transactionTypes: scopes.filter(
    (scope): scope is AnySupplierTransactionType => TRANSACTION_SET.has(scope),
  ),
  cooperationTypes: scopes.filter((scope): scope is SupplierCooperationType =>
    COOPERATION_SET.has(scope),
  ),
  paymentTerms: scopes.filter((scope): scope is SupplierPaymentTerm =>
    PAYMENT_SET.has(scope),
  ),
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
