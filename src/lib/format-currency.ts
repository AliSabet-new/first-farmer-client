/** Group every 3 digits for display (e.g. 1250000 → 1,250,000). */
export const formatCurrency = (value: number | string | null | undefined): string => {
  const num = typeof value === "string" ? Number(value.replace(/[^\d.-]/g, "")) : Number(value);
  if (!Number.isFinite(num)) return "0";

  return new Intl.NumberFormat("en-US", {
    useGrouping: true,
    maximumFractionDigits: 0,
  }).format(Math.round(num));
};

/** Format a digits-only string while typing: "1250000" → "1,250,000". */
export const formatGroupedDigits = (digits: string): string => {
  const cleaned = digits.replace(/[^\d]/g, "");
  if (!cleaned) return "";
  return formatCurrency(cleaned);
};

export const digitsOnly = (value: string): string => value.replace(/[^\d]/g, "");
