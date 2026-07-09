export type CategoryAttributeField = {
  key: string;
  label: string;
  type: "text" | "number";
  placeholder?: string;
};

export type CategoryAttributePreset = {
  id: "machinery" | "land";
  title: string;
  fields: CategoryAttributeField[];
};

const MACHINERY_PRESET: CategoryAttributePreset = {
  id: "machinery",
  title: "جزئیات ماشین‌آلات",
  fields: [
    { key: "brand", label: "برند", type: "text", placeholder: "مثلاً: John Deere" },
    { key: "model", label: "مدل", type: "text", placeholder: "مثلاً: 6155M" },
    { key: "yearBuilt", label: "سال ساخت", type: "number", placeholder: "مثلاً: 1399" },
    { key: "usageHours", label: "کارکرد (ساعت)", type: "number", placeholder: "مثلاً: 3200" },
  ],
};

const LAND_PRESET: CategoryAttributePreset = {
  id: "land",
  title: "جزئیات زمین / باغ",
  fields: [
    { key: "areaHectare", label: "مساحت (هکتار)", type: "number", placeholder: "مثلاً: 2.5" },
    { key: "waterSource", label: "منبع آب", type: "text", placeholder: "مثلاً: چاه / رودخانه" },
    { key: "soilType", label: "نوع خاک", type: "text", placeholder: "مثلاً: لومی" },
  ],
};

const MACHINERY_KEYWORDS = ["tractor", "combine", "machinery", "تراکتور", "کمباین", "ماشین"];
const LAND_KEYWORDS = ["land", "farm", "garden", "زمین", "مزرعه", "باغ"];
const AGRI_TIMING_KEYWORDS = [
  "crop",
  "produce",
  "agri",
  "field",
  "زراعت",
  "محصول",
  "کشت",
  "برداشت",
  "بذر",
  "صیفی",
];

const includesKeyword = (value: string, keywords: string[]) =>
  keywords.some((keyword) => value.includes(keyword));

export const resolveCategoryAttributePreset = (category?: { slug?: string | null; name?: string | null }) => {
  const source = `${category?.slug ?? ""} ${category?.name ?? ""}`.toLowerCase();
  if (!source.trim()) return null;
  if (includesKeyword(source, MACHINERY_KEYWORDS)) return MACHINERY_PRESET;
  if (includesKeyword(source, LAND_KEYWORDS)) return LAND_PRESET;
  return null;
};

export const shouldShowAgricultureTimingFields = (category?: { slug?: string | null; name?: string | null }) => {
  const source = `${category?.slug ?? ""} ${category?.name ?? ""}`.toLowerCase();
  if (!source.trim()) return false;
  return includesKeyword(source, AGRI_TIMING_KEYWORDS);
};
