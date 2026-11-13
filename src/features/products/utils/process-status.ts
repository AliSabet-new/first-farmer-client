/** Aval-compatible harvest lifecycle codes stored on owner products. */
export const OWNER_PRODUCT_PROCESS_STATUSES = [
  "BEFORE_HARVEST",
  "READY_TO_HARVEST",
  "PRE_SALE",
  "HARVESTING",
  "HARVESTED",
] as const;

export type OwnerProductProcessStatus = (typeof OWNER_PRODUCT_PROCESS_STATUSES)[number];

export const PROCESS_STATUS_OPTIONS: {
  value: OwnerProductProcessStatus;
  label: string;
}[] = [
  { value: "PRE_SALE", label: "پیش فروش" },
  { value: "BEFORE_HARVEST", label: "قبل از برداشت" },
  { value: "READY_TO_HARVEST", label: "آماده برداشت" },
  { value: "HARVESTING", label: "در حال برداشت" },
  { value: "HARVESTED", label: "برداشت شده" },
];

const LABEL_BY_STATUS: Record<OwnerProductProcessStatus, string> = {
  BEFORE_HARVEST: "قبل از برداشت",
  READY_TO_HARVEST: "آماده برداشت",
  PRE_SALE: "پیش فروش",
  HARVESTING: "در حال برداشت",
  HARVESTED: "برداشت شده",
};

export function normalizeProcessStatus(
  raw?: string | null,
): OwnerProductProcessStatus | null {
  if (raw == null) return null;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;
  return OWNER_PRODUCT_PROCESS_STATUSES.includes(trimmed as OwnerProductProcessStatus)
    ? (trimmed as OwnerProductProcessStatus)
    : null;
}

/** Card/detail label — برداشت شده shows as آماده ارسال (Aval). */
export function getProcessStatusDisplayLabel(processStatus?: string | null): string | null {
  const status = normalizeProcessStatus(processStatus);
  if (!status) return null;
  if (status === "HARVESTED") return "آماده ارسال";
  return LABEL_BY_STATUS[status];
}

/** Label inside the status picker — برداشت شده shows as آماده ارسال (Aval). */
export function getProcessStatusOptionLabel(value: OwnerProductProcessStatus): string {
  if (value === "HARVESTED") return "آماده ارسال";
  return LABEL_BY_STATUS[value];
}

export function isHarvestDateDisabledForProcessStatus(processStatus?: string | null): boolean {
  const status = normalizeProcessStatus(processStatus);
  return status === "HARVESTING" || status === "HARVESTED" || status === "READY_TO_HARVEST";
}

export function isHarvestDateRequiredForProcessStatus(processStatus?: string | null): boolean {
  return normalizeProcessStatus(processStatus) === "BEFORE_HARVEST";
}

export function isHarvestDateOptionalForProcessStatus(processStatus?: string | null): boolean {
  return normalizeProcessStatus(processStatus) === "PRE_SALE";
}

/** Aval: map pin is required only when status is قبل از برداشت (BEFORE_HARVEST). */
export function isMapRequiredForProcessStatus(processStatus?: string | null): boolean {
  return normalizeProcessStatus(processStatus) === "BEFORE_HARVEST";
}

export function shouldShowHarvestDatePicker(processStatus?: string | null): boolean {
  return (
    isHarvestDateRequiredForProcessStatus(processStatus) ||
    isHarvestDateOptionalForProcessStatus(processStatus)
  );
}

export function shouldClearHarvestedAtOnStatusChange(processStatus?: string | null): boolean {
  const status = normalizeProcessStatus(processStatus);
  return status === "HARVESTED" || status === "READY_TO_HARVEST" || status === "HARVESTING";
}

export function processStatusToneClass(processStatus?: string | null): string {
  const status = normalizeProcessStatus(processStatus);
  if (status === "HARVESTING") return "text-orange-600";
  if (status === "HARVESTED") return "text-emerald-600";
  if (status === "READY_TO_HARVEST") return "text-emerald-600";
  if (status === "PRE_SALE") return "text-amber-600";
  if (status === "BEFORE_HARVEST") return "text-emerald-700";
  return "text-gray-600";
}

export function processStatusBadgeClass(processStatus?: string | null): string {
  const status = normalizeProcessStatus(processStatus);
  if (status === "HARVESTING") return "bg-green-50 text-[#009688]";
  if (status === "HARVESTED") return "bg-blue-50 text-blue-700";
  if (status === "READY_TO_HARVEST") return "bg-blue-50 text-blue-700";
  if (status === "PRE_SALE") return "bg-orange-50 text-orange-700";
  if (status === "BEFORE_HARVEST") return "bg-green-50 text-green-700";
  return "bg-gray-100 text-gray-600";
}

/** Text-only status colors for feed grid cards (no badge background). */
export function processStatusBadgeTextClass(processStatus?: string | null): string {
  const status = normalizeProcessStatus(processStatus);
  if (status === "HARVESTING") return "text-[#009688]";
  if (status === "HARVESTED") return "text-blue-700";
  if (status === "READY_TO_HARVEST") return "text-blue-700";
  if (status === "PRE_SALE") return "text-orange-700";
  if (status === "BEFORE_HARVEST") return "text-green-700";
  return "text-gray-600";
}
