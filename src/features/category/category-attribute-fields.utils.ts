export type CategoryAttributeFieldType = "text" | "number" | "select" | "boolean";

export type CategoryAttributeField = {
  key: string;
  label: string;
  type: CategoryAttributeFieldType;
  required?: boolean;
  placeholder?: string | null;
  unit?: string | null;
  options?: string[];
  sortOrder?: number;
};

export type CategoryWithAttributeFields = {
  id: number;
  name: string;
  slug?: string;
  attributeFields?: CategoryAttributeField[] | null;
};

export type ListingAttributeRow = {
  key: string;
  label: string;
  value: string;
  unit?: string | null;
};

export const sortCategoryAttributeFields = (fields: CategoryAttributeField[]) =>
  fields.slice().sort((left, right) => (left.sortOrder ?? 0) - (right.sortOrder ?? 0));

const VALID_FIELD_TYPES = new Set(["text", "number", "select", "boolean"]);

const coerceAttributeField = (entry: unknown, index: number): CategoryAttributeField | null => {
  if (!entry || typeof entry !== "object") return null;
  const raw = entry as Record<string, unknown>;
  const key = String(raw.key ?? "").trim();
  const label = String(raw.label ?? "").trim();
  if (!key || !label) return null;

  const typeRaw = String(raw.type ?? "text").trim().toLowerCase();
  const type = (VALID_FIELD_TYPES.has(typeRaw) ? typeRaw : "text") as CategoryAttributeField["type"];
  const options = Array.isArray(raw.options)
    ? raw.options.map((option) => String(option).trim()).filter(Boolean)
    : [];

  return {
    key,
    label,
    type,
    required: Boolean(raw.required),
    placeholder: raw.placeholder != null ? String(raw.placeholder) : null,
    unit: raw.unit != null ? String(raw.unit) : null,
    options: type === "select" ? options : [],
    sortOrder: Number.isFinite(Number(raw.sortOrder)) ? Number(raw.sortOrder) : index,
  };
};

export const normalizeCategoryAttributeFields = (
  value: unknown,
): CategoryAttributeField[] => {
  if (!Array.isArray(value)) return [];
  return sortCategoryAttributeFields(
    value
      .map((entry, index) => coerceAttributeField(entry, index))
      .filter((field): field is CategoryAttributeField => field != null),
  );
};

export const resolveCategoryAttributeFields = (
  category?: CategoryWithAttributeFields | null,
): CategoryAttributeField[] => normalizeCategoryAttributeFields(category?.attributeFields);

export const formatAttributeDisplayValue = (value: unknown, _field?: CategoryAttributeField): string | null => {
  if (value == null || value === "") return null;
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  if (typeof value === "number") return value.toLocaleString("fa-IR");
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || null;
  }
  return String(value);
};

export const buildListingAttributeRows = (
  attributes: Record<string, unknown> | null | undefined,
  fields: CategoryAttributeField[],
): ListingAttributeRow[] => {
  if (!attributes || fields.length === 0) return [];

  return fields.flatMap((field) => {
    const formatted = formatAttributeDisplayValue(attributes[field.key], field);
    if (!formatted) return [];
    return [
      {
        key: field.key,
        label: field.label,
        value: formatted,
        unit: field.unit,
      },
    ];
  });
};

export const attributesAreEqual = (
  left: Record<string, unknown>,
  right: Record<string, unknown>,
) => {
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  if (leftKeys.length !== rightKeys.length) return false;
  return leftKeys.every((key) => Object.is(left[key], right[key]));
};

export const pruneAttributesForFields = (
  attributes: Record<string, unknown>,
  fields: CategoryAttributeField[],
) => {
  if (fields.length === 0) return {};
  const allowed = new Set(fields.map((field) => field.key));
  const next: Record<string, unknown> = {};
  for (const key of allowed) {
    if (attributes[key] !== undefined) next[key] = attributes[key];
  }
  return next;
};

export const slugifyAttributeKey = (label: string) =>
  label
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "_")
    .replace(/-+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64) || "field";

export const findCategoryInTree = <T extends { id: number; children?: T[] }>(
  nodes: T[],
  id: number,
): T | null => {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children?.length) {
      const found = findCategoryInTree(node.children, id);
      if (found) return found;
    }
  }
  return null;
};
