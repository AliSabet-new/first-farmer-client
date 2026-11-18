import {
  COMBINE_CROP_LABELS,
  DRONE_OPERATION_TYPE_LABELS,
  GREENHOUSE_CLIMATE_LABELS,
  GREENHOUSE_FACILITY_LABELS,
  GREENHOUSE_GROWING_LABELS,
  GREENHOUSE_SUBSTRATE_LABELS,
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

export const readGreenhouseCrops = (
  specialtyPayload: Record<string, unknown> | null | undefined,
): string[] => {
  if (!specialtyPayload) return [];
  const nested = specialtyPayload.GREENHOUSE;
  const payload =
    nested && typeof nested === "object" && !Array.isArray(nested)
      ? (nested as Record<string, unknown>)
      : specialtyPayload;
  return asStringArray(payload.primaryCrops).map((crop) => crop.trim()).filter(Boolean);
};

export const formatFaList = (items: string[]): string => {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} و ${items[1]}`;
  return `${items.slice(0, -1).join("، ")} و ${items[items.length - 1]}`;
};

export const greenhouseSpecialtySentence = (crops: string[]): string | null => {
  if (crops.length === 0) return null;
  if (crops.length === 1) return `تخصص اصلی این گلخانه ${crops[0]} است.`;
  return `تخصص اصلی این گلخانه ${formatFaList(crops)} است.`;
};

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
      (category === "LAB" && schemaId === "lab_v1") ||
      (category === "GREENHOUSE" && schemaId === "greenhouse_v1");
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
      continue;
    }

    if (category === "GREENHOUSE") {
      const chips = mapLabels(
        asStringArray(payload.facilityTypes),
        GREENHOUSE_FACILITY_LABELS,
      );
      const facts: SpecialtyFact[] = [];
      const area = asOptionalNumber(payload.coveredAreaM2);
      if (area != null) {
        facts.push({
          label: "مساحت پوشش",
          value: `${area.toLocaleString("fa-IR")} متر`,
        });
      }
      const systems = mapLabels(
        asStringArray(payload.growingSystems),
        GREENHOUSE_GROWING_LABELS,
      );
      if (systems.length) {
        facts.push({ label: "سیستم کشت", value: systems.join("، ") });
      }
      const climate = asOptionalText(payload.climateControl);
      if (climate && climate in GREENHOUSE_CLIMATE_LABELS) {
        facts.push({
          label: "اقلیم",
          value: GREENHOUSE_CLIMATE_LABELS[climate as keyof typeof GREENHOUSE_CLIMATE_LABELS],
        });
      }
      const crops = asStringArray(payload.primaryCrops);
      if (crops.length) chips.push(...crops);
      const offers = [
        payload.offersNurseryStock ? "نشا و نهال" : null,
        payload.offersProductionCapacity ? "ظرفیت تولید" : null,
        payload.offersSpaceRental ? "اجاره فضا" : null,
      ].filter(Boolean) as string[];
      if (offers.length) facts.push({ label: "خدمات", value: offers.join(" · ") });
      const fulfillment = [
        payload.pickupAvailable ? "تحویل حضوری" : null,
        payload.deliveryAvailable ? "ارسال" : null,
      ].filter(Boolean) as string[];
      if (fulfillment.length) {
        facts.push({ label: "نحوه تحویل", value: fulfillment.join(" · ") });
      }
      const substrate = asOptionalText(payload.defaultSubstrate);
      if (substrate && substrate in GREENHOUSE_SUBSTRATE_LABELS) {
        facts.push({
          label: "بستر کشت",
          value:
            GREENHOUSE_SUBSTRATE_LABELS[
              substrate as keyof typeof GREENHOUSE_SUBSTRATE_LABELS
            ],
        });
      }
      const notes = [
        asOptionalText(payload.orderNotes),
        asOptionalText(payload.contactHours)
          ? `ساعات پاسخگویی: ${asOptionalText(payload.contactHours)}`
          : null,
      ].filter(Boolean) as string[];
      if (chips.length || facts.length || notes.length) {
        sections.push({ category: "GREENHOUSE", title, chips, facts, notes });
      }
    }
  }

  return sections;
};

const GREENHOUSE_INTENT_LABELS: Record<string, string> = {
  BUY_INVENTORY: "نشا و نهال",
  RESERVE_CAPACITY: "رزرو ظرفیت تولید",
  RENT_SPACE: "اجاره فضای گلخانه",
  CUSTOM: "درخواست تأمین",
};

const GREENHOUSE_UNIT_LABELS: Record<string, string> = {
  TRAY: "سینی",
  PLANT: "بوته",
  POT: "گلدان",
  M2: "متر",
  BAG: "کیسه",
  PACKET: "پاکت",
  SEED: "دانه",
  KG: "کیلو",
  SACK: "گونی",
};

export const greenhouseRequestSummary = (
  category: string,
  specialty: Record<string, unknown> | null | undefined,
): string | null => {
  if (category !== "GREENHOUSE" || !specialty) return null;
  const seedToSeedling = specialty.supplyMode === "SEED_TO_SEEDLING";
  const stockOrder = specialty.orderMode === "STOCK";
  const intent = seedToSeedling
    ? "تحویل بذر"
    : stockOrder
      ? "سفارش نشای موجود"
      : typeof specialty.intent === "string"
      ? GREENHOUSE_INTENT_LABELS[specialty.intent] ?? specialty.intent
      : "خدمات گلخانه";
  const crop = typeof specialty.crop === "string" ? specialty.crop.trim() : "";
  const quantity = asOptionalNumber(specialty.quantity);
  const unit =
    typeof specialty.unit === "string" ? GREENHOUSE_UNIT_LABELS[specialty.unit] ?? "" : "";
  const amount =
    quantity != null ? `${quantity.toLocaleString("fa-IR")}${unit ? ` ${unit}` : ""}` : "";
  const hold = specialty.greenhouseHold;
  const reserved =
    hold &&
    typeof hold === "object" &&
    !Array.isArray(hold) &&
    (hold as { noHold?: boolean }).noHold !== true;
  return [intent, crop, amount, reserved ? "رزرو با پذیرش پیشنهاد" : null]
    .filter(Boolean)
    .join(" · ");
};
