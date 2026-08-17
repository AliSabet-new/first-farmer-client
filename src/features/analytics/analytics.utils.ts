import type {
  AnalyticsBreakdownItem,
  AnalyticsChartMode,
  AnalyticsComputedData,
  AnalyticsProductType,
} from "@/features/analytics/analytics.types";
import type { ProductCategoryNode } from "@/features/products/create/api/use-product-categories.api";

const ORCHARD_ROOT_SLUGS = ["fruits", "owner_product-محصولات-باغی"];
const ORCHARD_ROOT_NAME = "محصولات باغی";

export const parseWeightKg = (weight: string | null | undefined): number => {
  if (weight == null || weight === "") return 0;
  const value = Number(weight);
  return Number.isFinite(value) && value > 0 ? value : 0;
};

export const weightKgToTons = (weightKg: number): number =>
  weightKg > 0 ? Number((weightKg / 1000).toFixed(2)) : 0;

export const buildCategoryTypeMap = (
  tree: ProductCategoryNode[],
): Map<number, AnalyticsProductType> => {
  const map = new Map<number, AnalyticsProductType>();

  const walk = (
    node: ProductCategoryNode,
    inheritedType: AnalyticsProductType,
  ) => {
    const type: AnalyticsProductType =
      ORCHARD_ROOT_SLUGS.includes(node.slug) ||
      node.slug.includes("باغی") ||
      node.name.trim() === ORCHARD_ROOT_NAME ||
      inheritedType === "باغی"
        ? "باغی"
        : "زراعی";

    if (node.children.length === 0) {
      map.set(node.id, type);
      return;
    }

    node.children.forEach((child) => walk(child, type));
  };

  tree.forEach((node) => walk(node, "زراعی"));
  return map;
};

/** Apply chart mode value/percent on top of server-aggregated category rows. */
export const applyAnalyticsChartMode = (
  datas: AnalyticsBreakdownItem[],
  chartMode: AnalyticsChartMode,
): AnalyticsComputedData => {
  const totals = datas.reduce(
    (acc, item) => ({
      count: acc.count + item.count,
      area: acc.area + item.area,
      amount: acc.amount + item.amount,
    }),
    { count: 0, area: 0, amount: 0 },
  );

  const breakdown: AnalyticsBreakdownItem[] = datas
    .map((item) => {
      let value: number;
      let percent: number;

      switch (chartMode) {
        case "count":
          value = item.count;
          percent =
            totals.count > 0
              ? Number(((item.count / totals.count) * 100).toFixed(2))
              : 0;
          break;
        case "amount":
          value = Number(item.amount.toFixed(2));
          percent =
            totals.amount > 0
              ? Number(((item.amount / totals.amount) * 100).toFixed(2))
              : 0;
          break;
      }

      return {
        ...item,
        value,
        amount: Number(item.amount.toFixed(2)),
        area: Number(item.area.toFixed(2)),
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
    totalFilteredProducts: totals.count,
    totalArea: Number(totals.area.toFixed(2)),
    totalAmount: Number(totals.amount.toFixed(2)),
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

  return [...top5, { name: "غیره", value: otherValue }].sort(
    (a, b) => a.value - b.value,
  );
};
