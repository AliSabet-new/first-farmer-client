/** Convert Persian/Arabic-Indic digits to Latin 0-9. */
export const toLatinDigits = (value: string): string =>
  value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - "۰".charCodeAt(0)))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - "٠".charCodeAt(0)));

/** Soft cleanup while typing/pasting — keeps only digits and an optional leading +. */
export const sanitizePhoneInput = (raw: string): string =>
  toLatinDigits(String(raw ?? "")).replace(/[^\d+]/g, "");

/**
 * Normalize Iranian mobile numbers from typed or pasted input.
 * Handles Persian digits, spaces, dashes, RTL marks, +98 / 0098 / 98 prefixes.
 * Result shape: `0XXXXXXXXXXX`
 */
export const normalizeIranPhone = (raw: string): string => {
  let digits = sanitizePhoneInput(raw).replace(/^\+/, "");
  digits = digits.replace(/\D/g, "");

  if (digits.startsWith("0098")) digits = digits.slice(4);
  else if (digits.startsWith("98") && digits.length >= 12) digits = digits.slice(2);

  if (digits && !digits.startsWith("0")) digits = `0${digits}`;

  return digits;
};

export const isValidIranPhone = (raw: string): boolean => {
  const normalized = normalizeIranPhone(raw);
  // Iranian mobiles are 11 digits starting with 09 (after normalize).
  return /^09\d{9}$/.test(normalized);
};
