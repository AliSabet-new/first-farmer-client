export type AnalyticsChartMode = "count" | "amount" | "area";

export type AnalyticsProductType = "زراعی" | "باغی";

export type AnalyticsProduct = {
  id: number;
  categoryId: number | null;
  categoryName: string | null;
  provinceId: number | null;
  provinceName: string | null;
  cityId: number | null;
  cityName: string | null;
  weightKg: number;
};

export type AnalyticsBreakdownItem = {
  categoryId: number;
  name: string;
  value: number;
  area: number;
  count: number;
  amount: number;
  percent: number;
};

export type AnalyticsTopProduct = {
  name: string;
  count: number;
  area: number;
  amount: number;
};

export type AnalyticsComputedData = {
  datas: AnalyticsBreakdownItem[];
  totalFilteredProducts: number;
  totalArea: number;
  totalAmount: number;
  grt: AnalyticsTopProduct | null;
};
