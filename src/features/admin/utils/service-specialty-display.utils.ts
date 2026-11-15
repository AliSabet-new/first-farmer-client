import {
  COMBINE_CROP_LABELS,
  DRONE_OPERATION_TYPE_LABELS,
  GREENHOUSE_FACILITY_LABELS,
  LAB_TEST_MENU_LABELS,
} from "@/features/service-providers/apply/service-provider-apply.constants";
import { asStringList } from "@/lib/as-string-list";

export type ServiceSpecialtyRow = { label: string; value: string };

const asRecord = (value: unknown): Record<string, unknown> | null => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
};

const labelMappedList = (
  values: unknown,
  labels: Record<string, string>,
): string => {
  const list = asStringList(values);
  if (list.length === 0) return "";
  return list.map((item) => labels[item] ?? item).join("، ");
};

const formatNumber = (value: unknown, suffix?: string): string => {
  if (value == null || value === "") return "";
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  const text = n.toLocaleString("fa-IR");
  return suffix ? `${text} ${suffix}` : text;
};

/** Human-readable specialty rows for admin review of service applications. */
export const buildServiceSpecialtyRows = (
  categories: string[],
  specialtyPayload: unknown,
): ServiceSpecialtyRow[] => {
  const specialty = asRecord(specialtyPayload);
  if (!specialty) return [];

  const category = categories[0] ?? "";
  const rows: ServiceSpecialtyRow[] = [];

  if (category === "DRONE") {
    const ops = labelMappedList(
      specialty.operationTypes,
      DRONE_OPERATION_TYPE_LABELS,
    );
    if (ops) rows.push({ label: "نوع عملیات", value: ops });
    const payloadKg = formatNumber(specialty.payloadKg, "کیلوگرم");
    if (payloadKg) rows.push({ label: "ظرفیت بار", value: payloadKg });
    const tank = formatNumber(specialty.tankLiters, "لیتر");
    if (tank) rows.push({ label: "مخزن", value: tank });
    const fleet = formatNumber(specialty.fleetCount, "پهپاد");
    if (fleet) rows.push({ label: "تعداد ناوگان", value: fleet });
    if (typeof specialty.model === "string" && specialty.model.trim()) {
      rows.push({ label: "مدل", value: specialty.model.trim() });
    }
    if (
      typeof specialty.certificationsNotes === "string" &&
      specialty.certificationsNotes.trim()
    ) {
      rows.push({
        label: "مجوزها / گواهی‌ها",
        value: specialty.certificationsNotes.trim(),
      });
    }
    return rows;
  }

  if (category === "COMBINE") {
    const crops = labelMappedList(specialty.crops, COMBINE_CROP_LABELS);
    if (crops) rows.push({ label: "محصولات قابل برداشت", value: crops });
    const width = formatNumber(specialty.headerWidthM, "متر");
    if (width) rows.push({ label: "عرض هد", value: width });
    const fleet = formatNumber(specialty.fleetCount, "کمباین");
    if (fleet) rows.push({ label: "تعداد ناوگان", value: fleet });
    if (specialty.includesOperator != null) {
      rows.push({
        label: "اپراتور",
        value: specialty.includesOperator ? "همراه با اپراتور" : "بدون اپراتور",
      });
    }
    if (
      typeof specialty.harvestSeasonNotes === "string" &&
      specialty.harvestSeasonNotes.trim()
    ) {
      rows.push({
        label: "فصل برداشت",
        value: specialty.harvestSeasonNotes.trim(),
      });
    }
    return rows;
  }

  if (category === "LAB") {
    const menu = labelMappedList(specialty.testMenu, LAB_TEST_MENU_LABELS);
    if (menu) rows.push({ label: "فهرست آزمایش‌ها", value: menu });
    const days = formatNumber(specialty.turnaroundDays, "روز کاری");
    if (days) rows.push({ label: "زمان پاسخ", value: days });
    const dropoff = Boolean(specialty.sampleDropoff);
    const pickup = Boolean(specialty.samplePickup);
    if (dropoff || pickup) {
      rows.push({
        label: "نمونه",
        value: [dropoff ? "تحویل حضوری" : null, pickup ? "جمع‌آوری" : null]
          .filter(Boolean)
          .join(" · "),
      });
    }
    if (typeof specialty.hoursNotes === "string" && specialty.hoursNotes.trim()) {
      rows.push({ label: "ساعات کاری", value: specialty.hoursNotes.trim() });
    }
    if (
      typeof specialty.accreditationNotes === "string" &&
      specialty.accreditationNotes.trim()
    ) {
      rows.push({
        label: "اعتبارنامه",
        value: specialty.accreditationNotes.trim(),
      });
    }
    return rows;
  }

  if (category === "GREENHOUSE") {
    const facilities = labelMappedList(specialty.facilityTypes, GREENHOUSE_FACILITY_LABELS);
    if (facilities) rows.push({ label: "نوع سازه", value: facilities });
    const area = formatNumber(specialty.coveredAreaM2, "متر مربع");
    if (area) rows.push({ label: "مساحت پوشش", value: area });
    const crops = asStringList(specialty.primaryCrops).join("، ");
    if (crops) rows.push({ label: "گونه‌های نشا", value: crops });
    return rows;
  }

  return rows;
};
