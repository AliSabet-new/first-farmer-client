import type { ProductCategoryNode } from "@/features/products/create/api/use-product-categories.api";
import {
  EQUIPMENT_ACTIVITY_CATEGORY_LABELS,
  INPUTS_ACTIVITY_CATEGORY_LABELS,
  LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS,
  PRODUCT_ACTIVITY_CATEGORY_LABELS,
} from "@/features/suppliers/apply/supplier-apply.constants";

export type CatalogLabelLookup =
  | Map<string, string>
  | Record<string, string>
  | null
  | undefined;

const lookupLabel = (
  key: string,
  labels?: CatalogLabelLookup,
): string | null => {
  if (!labels) return null;
  if (labels instanceof Map) return labels.get(key) ?? null;
  return labels[key] ?? null;
};

/** Flatten category tree into slug → Persian name (also keys by name for legacy rows). */
export const buildCategorySlugLabelMap = (
  nodes: ProductCategoryNode[] | undefined | null,
): Map<string, string> => {
  const map = new Map<string, string>();
  const walk = (list: ProductCategoryNode[]) => {
    for (const node of list) {
      const name = node.name?.trim();
      const slug = node.slug?.trim();
      if (name) {
        if (slug) map.set(slug, name);
        map.set(name, name);
      }
      if (node.children?.length) walk(node.children);
    }
  };
  if (nodes?.length) walk(nodes);
  return map;
};

/** Turn stored category/tag slugs into readable Persian labels. */
export const formatCatalogSlugLabel = (
  raw?: string | null,
  labels?: CatalogLabelLookup,
): string | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const fromTree = lookupLabel(trimmed, labels);
  if (fromTree) return fromTree;

  const known =
    PRODUCT_ACTIVITY_CATEGORY_LABELS[
      trimmed as keyof typeof PRODUCT_ACTIVITY_CATEGORY_LABELS
    ] ??
    INPUTS_ACTIVITY_CATEGORY_LABELS[
      trimmed as keyof typeof INPUTS_ACTIVITY_CATEGORY_LABELS
    ] ??
    EQUIPMENT_ACTIVITY_CATEGORY_LABELS[
      trimmed as keyof typeof EQUIPMENT_ACTIVITY_CATEGORY_LABELS
    ] ??
    LEGACY_INPUTS_ACTIVITY_CATEGORY_LABELS[trimmed];
  if (known) return known;

  // e.g. owner_product-سیر → سیر ; owner_product-محصولات-زراعی → محصولات زراعی
  const withoutPrefix = trimmed.replace(
    /^(owner_product|classified|inputs)[-_]/i,
    "",
  );
  const spaced = withoutPrefix
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return spaced || trimmed;
};

export const formatCatalogSlugLabels = (
  values: unknown,
  limitOrOptions:
    | number
    | { limit?: number; labels?: CatalogLabelLookup } = 8,
): string[] => {
  const limit =
    typeof limitOrOptions === "number"
      ? limitOrOptions
      : (limitOrOptions.limit ?? 8);
  const labels =
    typeof limitOrOptions === "number" ? undefined : limitOrOptions.labels;

  if (!Array.isArray(values)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    if (typeof value !== "string") continue;
    const label = formatCatalogSlugLabel(value, labels);
    if (!label || seen.has(label)) continue;
    seen.add(label);
    out.push(label);
    if (out.length >= limit) break;
  }
  return out;
};
