const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Convert Persian/Arabic digits to English 0-9. */
export const toEnglishDigits = (value: string): string =>
  value
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)));

/**
 * Extract an integer digit string from user input / pasted amounts.
 * Drops grouping separators and any fractional part so values like
 * "5,000.00" or "5000.00" become "5000" — never "500000".
 */
export const digitsOnly = (value: string): string => {
  const normalized = toEnglishDigits(value).replace(/[,،\s\u200c\u00a0\u066c]/g, "");
  const integerPart = normalized.split(/[.\u066B]/)[0] ?? "";
  return integerPart.replace(/\D/g, "");
};

/** Parse a currency-like value to a finite number (fractional inputs are rounded). */
export const parseCurrencyNumber = (value: number | string | null | undefined): number => {
  if (value == null || value === "") return Number.NaN;
  if (typeof value === "number") return value;

  const normalized = toEnglishDigits(value).replace(/[,،\s\u200c\u00a0\u066c]/g, "");
  const num = Number(normalized);
  return num;
};

/** Group every 3 digits for display (e.g. 1250000 → 1,250,000). */
export const formatCurrency = (value: number | string | null | undefined): string => {
  const num = parseCurrencyNumber(value);
  if (!Number.isFinite(num)) return "0";

  return new Intl.NumberFormat("en-US", {
    useGrouping: true,
    maximumFractionDigits: 0,
  }).format(Math.round(num));
};

/** Format a digits-only string while typing: "1250000" → "1,250,000". */
export const formatGroupedDigits = (digits: string): string => {
  const cleaned = digitsOnly(digits);
  if (!cleaned) return "";
  return formatCurrency(cleaned);
};
