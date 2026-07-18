import type { ProductCategoryNode } from "@/features/products/create/api/use-product-categories.api";

export function flattenCategoryTree(nodes: ProductCategoryNode[]): ProductCategoryNode[] {
  const result: ProductCategoryNode[] = [];
  const walk = (list: ProductCategoryNode[]) => {
    for (const node of list) {
      result.push(node);
      if (node.children?.length) walk(node.children);
    }
  };
  walk(nodes);
  return result;
}
