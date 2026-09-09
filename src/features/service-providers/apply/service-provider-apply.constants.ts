/** Phase 0 specialty option lists for service-provider apply (no pricing). */

export const DRONE_OPERATION_TYPES = [
  "SPRAYING",
  "SEEDING",
  "MAPPING",
  "OTHER",
] as const;

export type DroneOperationType = (typeof DRONE_OPERATION_TYPES)[number];

export const DRONE_OPERATION_TYPE_LABELS: Record<DroneOperationType, string> = {
  SPRAYING: "سم‌پاشی",
  SEEDING: "بذرپاشی",
  MAPPING: "نقشه‌برداری",
  OTHER: "سایر",
};

export const COMBINE_CROPS = [
  "WHEAT",
  "BARLEY",
  "CORN",
  "RICE",
  "CANOLA",
  "SUNFLOWER",
  "OTHER",
] as const;

export type CombineCrop = (typeof COMBINE_CROPS)[number];

export const COMBINE_CROP_LABELS: Record<CombineCrop, string> = {
  WHEAT: "گندم",
  BARLEY: "جو",
  CORN: "ذرت",
  RICE: "برنج",
  CANOLA: "کلزا",
  SUNFLOWER: "آفتابگردان",
  OTHER: "سایر",
};

export const LAB_TEST_MENU = [
  "SOIL",
  "SEED",
  "WATER",
  "LEAF",
  "FERTILIZER",
  "PESTICIDE_RESIDUE",
  "OTHER",
] as const;

export type LabTestMenuItem = (typeof LAB_TEST_MENU)[number];

export const LAB_TEST_MENU_LABELS: Record<LabTestMenuItem, string> = {
  SOIL: "خاک",
  SEED: "بذر",
  WATER: "آب",
  LEAF: "برگ",
  FERTILIZER: "کود",
  PESTICIDE_RESIDUE: "باقی‌مانده سم",
  OTHER: "سایر",
};

export const COVERAGE_NATIONWIDE_ID = "__nationwide__";

export const droneOperationTypeOptions = DRONE_OPERATION_TYPES.map((id) => ({
  id,
  label: DRONE_OPERATION_TYPE_LABELS[id],
}));

export const combineCropOptions = COMBINE_CROPS.map((id) => ({
  id,
  label: COMBINE_CROP_LABELS[id],
}));

export const labTestMenuOptions = LAB_TEST_MENU.map((id) => ({
  id,
  label: LAB_TEST_MENU_LABELS[id],
}));

/** Category-specific placeholders / sample copy for the apply form. */
export type ServiceApplyPlaceholders = {
  displayName: string;
  description: string;
  addressLine: string;
  mapMarker: string;
  interestTags: string;
  coverageNotes: string;
  coverageRadius: string;
  yearsOfExperience: string;
  /** Specialty-step extras */
  specialty: Record<string, string>;
};

export const SERVICE_APPLY_PLACEHOLDERS: Record<
  "DRONE" | "COMBINE" | "LAB",
  ServiceApplyPlaceholders
> = {
  DRONE: {
    displayName: "مثلاً خدمات پهپادی رضایی",
    description:
      "مثلاً سم‌پاشی و نقشه‌برداری مزارع گندم و باغات — پوشش استان‌های غربی",
    addressLine: "مثلاً پایگاه پرواز، روستای …، جنب میدان کشاورزی",
    mapMarker: "پایگاه پهپاد",
    interestTags: "مثلاً سم‌پاشی، بذرپاشی، نقشه‌برداری، باغات",
    coverageNotes: "مثلاً دشت‌های هموار؛ پرواز شبانه انجام نمی‌شود",
    coverageRadius: "مثلاً ۴۰",
    yearsOfExperience: "مثلاً ۵",
    specialty: {
      operationTypes: "سم‌پاشی، بذرپاشی، نقشه‌برداری…",
      payloadKg: "مثلاً ۱۰ کیلوگرم",
      tankLiters: "مثلاً ۱۶ لیتر",
      fleetCount: "مثلاً ۲ پهپاد",
      model: "مثلاً DJI Agras T40",
      certifications: "مثلاً مجوز سازمان هواپیمایی، بیمه مسئولیت، گواهی سم‌پاشی",
    },
  },
  COMBINE: {
    displayName: "مثلاً برداشت مکانیزه کرمانشاه",
    description:
      "مثلاً برداشت گندم و جو با کمباین — فصل تابستان، غرب کشور",
    addressLine: "مثلاً پارکینگ ماشین‌آلات، جاده اصلی …",
    mapMarker: "محل استقرار کمباین",
    interestTags: "مثلاً گندم، جو، کلزا، برداشت شبانه",
    coverageNotes: "مثلاً فقط مزارع دیم؛ شیب زیاد قابل برداشت نیست",
    coverageRadius: "مثلاً ۸۰",
    yearsOfExperience: "مثلاً ۱۲",
    specialty: {
      crops: "گندم، جو، ذرت…",
      headerWidth: "مثلاً ۵ متر",
      fleetCount: "مثلاً ۱ کمباین",
      harvestSeason: "مثلاً خرداد تا مرداد — کرمانشاه و ایلام",
    },
  },
  LAB: {
    displayName: "مثلاً آزمایشگاه خاک سبز",
    description:
      "مثلاً آنالیز خاک، آب و برگ برای کشاورزان و باغداران",
    addressLine: "مثلاً خیابان کشاورزی، پلاک ۱۲، طبقه همکف",
    mapMarker: "محل آزمایشگاه",
    interestTags: "مثلاً خاک، آب آبیاری، باقی‌مانده سم، کود",
    coverageNotes: "مثلاً پذیرش نمونه پستی از سراسر استان",
    coverageRadius: "مثلاً ۳۰",
    yearsOfExperience: "مثلاً ۸",
    specialty: {
      testMenu: "خاک، آب، برگ، کود…",
      turnaroundDays: "مثلاً ۳ روز کاری",
      workingHours: "مثلاً شنبه تا چهارشنبه ۹ تا ۱۷",
      accreditations: "مثلاً استاندارد ملی، مجوز جهاد کشاورزی",
    },
  },
};
