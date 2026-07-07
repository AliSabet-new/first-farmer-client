import type { ProductCategoryNode } from "@/features/products/create/api/use-product-categories.api";

import type {
  AnalyticsBreakdownItem,
  AnalyticsChartMode,
  AnalyticsComputedData,
  AnalyticsProduct,
  AnalyticsProductType,
} from "@/features/analytics/analytics.types";

const ORCHARD_ROOT_SLUG = "fruits";

export const parseWeightKg = (weight: string | null | undefined): number => {
  if (weight == null || weight === "") return 0;
  const value = Number(weight);
  return Number.isFinite(value) && value > 0 ? value : 0;
};

export const weightKgToTons = (weightKg: number): number =>
  weightKg > 0 ? Number((weightKg / 1000).toFixed(2)) : 0;

export const buildCategoryTypeMap = (tree: ProductCategoryNode[]): Map<number, AnalyticsProductType> => {
  const map = new Map<number, AnalyticsProductType>();

  const walk = (node: ProductCategoryNode, inheritedType: AnalyticsProductType) => {
    const type: AnalyticsProductType =
      node.slug === ORCHARD_ROOT_SLUG || inheritedType === "باغی" ? "باغی" : "زراعی";

    if (node.children.length === 0) {
      map.set(node.id, type);
      return;
    }

    node.children.forEach((child) => walk(child, type));
  };

  tree.forEach((node) => walk(node, "زراعی"));
  return map;
};

type ComputeAnalyticsInput = {
  products: AnalyticsProduct[];
  provinceId: number | null;
  cityId: number | null;
  productType: AnalyticsProductType;
  chartMode: AnalyticsChartMode;
  categoryTypeMap: Map<number, AnalyticsProductType>;
};

export const computeAnalyticsStats = ({
  products,
  provinceId,
  cityId,
  productType,
  chartMode,
  categoryTypeMap,
}: ComputeAnalyticsInput): AnalyticsComputedData => {
  let filtered = products;

  if (provinceId != null) {
    filtered = filtered.filter((item) => item.provinceId === provinceId);
  }

  if (cityId != null) {
    filtered = filtered.filter((item) => item.cityId === cityId);
  }

  const filteredByType = filtered.filter((item) => {
    if (item.categoryId == null) return false;
    return categoryTypeMap.get(item.categoryId) === productType;
  });

  const totalAmount = filteredByType.reduce((sum, item) => sum + weightKgToTons(item.weightKg), 0);

  const dataByCategory = new Map<
    number,
    { count: number; area: number; amount: number; name: string }
  >();

  filteredByType.forEach((item) => {
    if (item.categoryId == null || !item.categoryName) return;

    const amount = weightKgToTons(item.weightKg);
    const existing = dataByCategory.get(item.categoryId);

    if (!existing) {
      dataByCategory.set(item.categoryId, {
        count: 1,
        area: 0,
        amount,
        name: item.categoryName,
      });
      return;
    }

    existing.count += 1;
    existing.amount += amount;
  });

  const totals = [...dataByCategory.values()].reduce(
    (acc, item) => ({
      count: acc.count + item.count,
      area: acc.area + item.area,
      amount: acc.amount + item.amount,
    }),
    { count: 0, area: 0, amount: 0 },
  );

  const breakdown: AnalyticsBreakdownItem[] = [...dataByCategory.entries()]
    .map(([categoryId, data]) => {
      let value: number;
      let percent: number;

      switch (chartMode) {
        case "count":
          value = data.count;
          percent =
            totals.count > 0 ? Number(((data.count / totals.count) * 100).toFixed(2)) : 0;
          break;
        case "amount":
          value = Number(data.amount.toFixed(2));
          percent =
            totals.amount > 0 ? Number(((data.amount / totals.amount) * 100).toFixed(2)) : 0;
          break;
        case "area":
          value = Number(data.area.toFixed(2));
          percent = totals.area > 0 ? Number(((data.area / totals.area) * 100).toFixed(2)) : 0;
          break;
      }

      return {
        categoryId,
        name: data.name,
        value,
        area: Number(data.area.toFixed(2)),
        count: data.count,
        amount: Number(data.amount.toFixed(2)),
        percent,
      };
    })
    .filter((item) => item.name !== "" && item.value > 0)
    .sort((a, b) => b.value - a.value);

  const topProduct = breakdown[0]
    ? {
        name: breakdown[0].name,
        count: breakdown[0].count,
        area: breakdown[0].area,
        amount: breakdown[0].amount,
      }
    : null;

  return {
    datas: breakdown,
    totalFilteredProducts: filteredByType.length,
    totalArea: 0,
    totalAmount: Number(totalAmount.toFixed(2)),
    grt: topProduct,
  };
};

export const buildChartSeries = (
  datas: AnalyticsBreakdownItem[],
): { name: string; value: number }[] => {
  const sortedDesc = [...datas].sort((a, b) => b.value - a.value);

  if (sortedDesc.length <= 5) {
    return [...sortedDesc].sort((a, b) => a.value - b.value);
  }

  const top5 = sortedDesc.slice(0, 5);
  const others = sortedDesc.slice(5);
  const otherValue = others.reduce((sum, item) => sum + item.value, 0);

  return [...top5, { name: "غیره", value: otherValue }].sort((a, b) => a.value - b.value);
};
