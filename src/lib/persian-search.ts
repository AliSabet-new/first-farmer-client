/**
 * Persian/Arabic letter folds for client-side search matching (not for display).
 * Keep in sync with server `common/utils/persian-search.utils.ts`.
 *
 * Packages with similar goals: `arabic-normalize`, `persian-normalize`, `parsi-text`.
 * Local fold keeps client/server SQL-parity mapping identical without a dependency.
 */

const PERSIAN_SEARCH_LETTER_FOLDS: ReadonlyArray<readonly [from: string, to: string]> = [
  ["آ", "ا"],
  ["أ", "ا"],
  ["إ", "ا"],
  ["ٱ", "ا"],
  ["ء", ""],
  ["ی", "ي"],
  ["ى", "ي"],
  ["ے", "ي"],
  ["ئ", "ي"],
  ["ک", "ك"],
  ["ڪ", "ك"],
  ["ة", "ه"],
  ["ہ", "ه"],
  ["ۀ", "ه"],
  ["ۃ", "ه"],
  ["ؤ", "و"],
  ["ـ", ""],
] as const;

const HARAKAT_AND_MARKS_RE =
  /[\u064B-\u065F\u0670\u06D6-\u06ED\u08E4-\u08FF\uFE70-\uFE7F]/g;

const ZWNJ_RE = /\u200c+/g;

const SEARCH_PUNCTUATION_RE =
  /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~«»؟،؛…٫٬]/g;

const toLatinDigits = (value: string): string =>
  value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - "۰".charCodeAt(0)))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - "٠".charCodeAt(0)));

/** Fold text so آ/ا، ی/ي، ک/ك، etc. compare equal (SQL parity). */
export function foldPersianForSearch(input: string): string {
  let value = String(input ?? "").normalize("NFC");
  value = value.replace(HARAKAT_AND_MARKS_RE, "");
  value = value.replace(ZWNJ_RE, "");
  for (const [from, to] of PERSIAN_SEARCH_LETTER_FOLDS) {
    if (from) value = value.split(from).join(to);
  }
  value = toLatinDigits(value);
  value = value.toLocaleLowerCase("fa-IR");
  return value.trim().replace(/\s+/g, " ");
}

/** Resolve-layer normalize: fold + strip punctuation (local filters). */
export function normalizePersianSearchQuery(input: string): string {
  const folded = foldPersianForSearch(input);
  return folded.replace(SEARCH_PUNCTUATION_RE, " ").trim().replace(/\s+/g, " ");
}

/** Space-insensitive key for compound variants. */
export function compactPersianSearchKey(input: string): string {
  return normalizePersianSearchQuery(input).replace(/\s+/g, "");
}

/** True when haystack contains needle after Persian search folding. */
export function persianIncludes(haystack: string, needle: string): boolean {
  const foldedNeedle = normalizePersianSearchQuery(needle);
  if (!foldedNeedle) return true;
  return normalizePersianSearchQuery(haystack).includes(foldedNeedle);
}
