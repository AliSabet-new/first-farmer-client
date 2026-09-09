import {
  COMBINE_CROP_LABELS,
  DRONE_OPERATION_TYPE_LABELS,
  LAB_TEST_MENU_LABELS,
} from "@/features/service-providers/apply/service-provider-apply.constants";
import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
} from "@/features/service-providers/service-category.registry";

export type SpecialtyFact = {
  label: string;
  value: string;
};

export type SpecialtySection = {
  category: ServiceCategoryPhase0;
  title: string;
  chips: string[];
  facts: SpecialtyFact[];
  notes: string[];
};

const asStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.map(String).filter(Boolean) : [];

const asOptionalText = (value: unknown): string | null => {
  if (value == null) return null;
  const text = String(value).trim();
  return text || null;
};

const asOptionalNumber = (value: unknown): number | null => {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const mapLabels = (
  values: string[],
  labels: Record<string, string>,
): string[] => values.map((id) => labels[id] ?? id);

export const buildSpecialtySections = (
  categories: readonly string[] | null | undefined,
  specialtyPayload: Record<string, unknown> | null | undefined,
): SpecialtySection[] => {
  const root = specialtyPayload ?? {};
  const list = (categories ?? []).filter(isServiceCategoryPhase0);
  const sections: SpecialtySection[] = [];

  for (const category of list) {
    const title = SERVICE_CATEGORY_CONFIG[category].labelFa;
    const nested =
      root[category] && typeof root[category] === "object"
        ? (root[category] as Record<string, unknown>)
        : null;
    const payload = nested ?? root;
    const schemaId = asOptionalText(payload.schemaId);
    const matchesSchema =
      nested != null ||
      !schemaId ||
      (category === "DRONE" && schemaId === "drone_v1") ||
      (category === "COMBINE" && schemaId === "combine_v1") ||
      (category === "LAB" && schemaId === "lab_v1");
    if (!matchesSchema) continue;

    if (category === "DRONE") {
      const chips = mapLabels(
        asStringArray(payload.operationTypes),
        DRONE_OPERATION_TYPE_LABELS,
      );
      const facts: SpecialtyFact[] = [];
      const payloadKg = asOptionalNumber(payload.payloadKg);
      const tankLiters = asOptionalNumber(payload.tankLiters);
      const fleetCount = asOptionalNumber(payload.fleetCount);
      const model = asOptionalText(payload.model);
      if (payloadKg != null) {
        facts.push({
          label: "ظرفیت بار",
          value: `${payloadKg.toLocaleString("fa-IR")} کیلوگرم`,
        });
      }
      if (tankLiters != null) {
        facts.push({
          label: "مخزن",
          value: `${tankLiters.toLocaleString("fa-IR")} لیتر`,
        });
      }
      if (fleetCount != null) {
        facts.push({
          label: "تعداد پهپاد",
          value: `${fleetCount.toLocaleString("fa-IR")} دستگاه`,
        });
      }
      if (model) facts.push({ label: "مدل", value: model });
      const notes = [asOptionalText(payload.certificationsNotes)].filter(
        Boolean,
      ) as string[];
      if (chips.length || facts.length || notes.length) {
        sections.push({ category: "DRONE", title, chips, facts, notes });
      }
      continue;
    }

    if (category === "COMBINE") {
      const chips = mapLabels(asStringArray(payload.crops), COMBINE_CROP_LABELS);
      const facts: SpecialtyFact[] = [];
      const headerWidthM = asOptionalNumber(payload.headerWidthM);
      const fleetCount = asOptionalNumber(payload.fleetCount);
      if (headerWidthM != null) {
        facts.push({
          label: "عرض هد",
          value: `${headerWidthM.toLocaleString("fa-IR")} متر`,
        });
      }
      if (fleetCount != null) {
        facts.push({
          label: "تعداد کمباین",
          value: `${fleetCount.toLocaleString("fa-IR")} دستگاه`,
        });
      }
      if (payload.includesOperator != null) {
        facts.push({
          label: "اپراتور",
          value: payload.includesOperator ? "همراه اپراتور" : "بدون اپراتور",
        });
      }
      const notes = [asOptionalText(payload.harvestSeasonNotes)].filter(
        Boolean,
      ) as string[];
      if (chips.length || facts.length || notes.length) {
        sections.push({ category: "COMBINE", title, chips, facts, notes });
      }
      continue;
    }

    if (category === "LAB") {
      const chips = mapLabels(
        asStringArray(payload.testMenu),
        LAB_TEST_MENU_LABELS,
      );
      const facts: SpecialtyFact[] = [];
      const turnaroundDays = asOptionalNumber(payload.turnaroundDays);
      if (turnaroundDays != null) {
        facts.push({
          label: "زمان آماده‌سازی",
          value: `${turnaroundDays.toLocaleString("fa-IR")} روز`,
        });
      }
      const sampleBits: string[] = [];
      if (payload.sampleDropoff) sampleBits.push("تحویل حضوری نمونه");
      if (payload.samplePickup) sampleBits.push("جمع‌آوری نمونه");
      if (sampleBits.length) {
        facts.push({ label: "نمونه", value: sampleBits.join(" · ") });
      }
      const notes = [
        asOptionalText(payload.hoursNotes),
        asOptionalText(payload.accreditationNotes),
      ].filter(Boolean) as string[];
      if (chips.length || facts.length || notes.length) {
        sections.push({ category: "LAB", title, chips, facts, notes });
      }
    }
  }

  return sections;
};
