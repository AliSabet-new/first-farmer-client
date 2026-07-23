/** Coerce API JSON fields that MariaDB may return as arrays or JSON strings. */
export const asStringList = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : String(item ?? "").trim()))
      .filter(Boolean);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return asStringList(parsed);
    } catch {
      return trimmed
        .split(/[،,]/)
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return [];
};
