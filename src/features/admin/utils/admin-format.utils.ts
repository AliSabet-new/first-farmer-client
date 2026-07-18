import { formatCurrency } from "@/lib/format-currency";

export const PAGE_SIZE = 20;
export const ADMIN_SEARCH_DEBOUNCE_MS = 350;

export const toPersianDate = (value?: string | Date | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

export const stringifyJsonPretty = (value: unknown) => JSON.stringify(value, null, 2);

export const toPersianPriceHint = (raw?: string | number | null) => {
  if (raw == null || raw === "") return null;
  const numeric = Number(String(raw).replace(/[^\d.-]/g, ""));
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  return `${formatCurrency(numeric)} تومان`;
};
