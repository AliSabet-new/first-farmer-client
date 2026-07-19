import type { EquipmentKind } from "@/features/equipment/types";
import { EQUIPMENT_KIND_LABELS } from "@/features/equipment/types";

export const EQUIPMENT_KIND_SLUGS: Record<EquipmentKind, string> = {
  DRONE: "drone",
  COMBINE: "combine",
};

export const EQUIPMENT_KIND_FROM_SLUG: Record<string, EquipmentKind> = {
  drone: "DRONE",
  combine: "COMBINE",
};

export const EQUIPMENT_LIST_SUBTITLES: Record<EquipmentKind, string> = {
  DRONE: "سم‌پاشی، بذرپاشی و پایش نزدیک شما",
  COMBINE: "برداشت و اجاره کمباین نزدیک شما",
};

export const parseEquipmentKindSlug = (slug?: string | null): EquipmentKind | null => {
  if (!slug) return null;
  return EQUIPMENT_KIND_FROM_SLUG[slug.toLowerCase()] ?? null;
};

export const equipmentListPath = (kind: EquipmentKind) =>
  `/equipment/${EQUIPMENT_KIND_SLUGS[kind]}`;

export const equipmentMapPath = (kind: EquipmentKind, focusId?: number | null) => {
  const base = `/equipment/${EQUIPMENT_KIND_SLUGS[kind]}/map`;
  return focusId ? `${base}?focus=${focusId}` : base;
};

export const equipmentKindTitle = (kind: EquipmentKind) => EQUIPMENT_KIND_LABELS[kind];
