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
