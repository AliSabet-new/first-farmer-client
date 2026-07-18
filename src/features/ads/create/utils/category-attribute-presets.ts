import {
  findCategoryInTree,
  normalizeCategoryAttributeFields,
  type CategoryAttributeField,
  type CategoryWithAttributeFields,
} from "@/features/category/category-attribute-fields.utils";

export type CategoryAttributePreset = {
  title: string;
  fields: CategoryAttributeField[];
};

type TreeCategory = {
  id: number;
  name?: string | null;
  attributeFields?: CategoryAttributeField[] | unknown | null;
  children?: TreeCategory[];
};

type CategoryLike = {
  id?: number;
  name?: string | null;
  slug?: string;
  attributeFields?: CategoryAttributeField[] | unknown | null;
};

/**
 * Walk the category tree from a node up to roots and return the nearest
 * non-empty attribute schema (matches server parent inheritance).
 */
export const resolveEffectiveAttributeFields = (
  tree: TreeCategory[],
  categoryId: number,
): CategoryAttributeField[] => {
  const path: TreeCategory[] = [];

  const walk = (nodes: TreeCategory[], trail: TreeCategory[]): boolean => {
    for (const node of nodes) {
      const next = [...trail, node];
      if (node.id === categoryId) {
        path.push(...next);
        return true;
      }
      if (node.children?.length && walk(node.children, next)) return true;
    }
    return false;
  };

  walk(tree, []);
  if (path.length === 0) {
    const lone = findCategoryInTree(tree, categoryId);
    return normalizeCategoryAttributeFields(lone?.attributeFields);
  }

  for (let index = path.length - 1; index >= 0; index -= 1) {
    const fields = normalizeCategoryAttributeFields(path[index]?.attributeFields);
    if (fields.length > 0) return fields;
  }
  return [];
};

/** DB-only attribute schema for forms (no keyword presets). */
export const resolveCategoryAttributePreset = (
  category?: CategoryLike | CategoryWithAttributeFields | null,
  tree?: TreeCategory[],
): CategoryAttributePreset | null => {
  if (!category) return null;

  const fields =
    tree && category.id != null
      ? resolveEffectiveAttributeFields(tree, category.id)
      : normalizeCategoryAttributeFields(category.attributeFields);

  if (fields.length === 0) return null;
  return {
    title: `جزئیات ${category.name?.trim() || "دسته‌بندی"}`,
    fields,
  };
};

export const resolveOwnerProductAttributePreset = resolveCategoryAttributePreset;

/** Planted-at UI: hide for machinery schemas (document/tire hours). */
export const shouldShowAgricultureTimingFields = (
  category?: CategoryLike | CategoryWithAttributeFields | null,
  tree?: TreeCategory[],
) => {
  if (!category) return true;
  const fields =
    tree && category.id != null
      ? resolveEffectiveAttributeFields(tree, category.id)
      : normalizeCategoryAttributeFields(category.attributeFields);

  const machineryKeys = new Set(["worked_hour", "document_status", "lastic_status"]);
  if (fields.some((field) => machineryKeys.has(field.key))) return false;
  return true;
};
