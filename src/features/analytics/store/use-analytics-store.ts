import { create } from "zustand";

import type {
  AnalyticsBreakdownItem,
  AnalyticsChartMode,
  AnalyticsProductType,
  AnalyticsTopProduct,
} from "@/features/analytics/analytics.types";

type AnalyticsState = {
  provinceId: number | null;
  cityId: number | null;
  productType: AnalyticsProductType;
  chartMode: AnalyticsChartMode;
  datas: AnalyticsBreakdownItem[];
  totalFilteredProducts: number;
  totalArea: number;
  totalAmount: number;
  grt: AnalyticsTopProduct | null;
  setProvinceId: (id: number | null) => void;
  setCityId: (id: number | null) => void;
  setProductType: (type: AnalyticsProductType) => void;
  setChartMode: (mode: AnalyticsChartMode) => void;
  setStatisticsData: (data: {
    datas: AnalyticsBreakdownItem[];
    totalFilteredProducts: number;
    totalArea: number;
    totalAmount: number;
    grt: AnalyticsTopProduct | null;
  }) => void;
  reset: () => void;
};

const initialState = {
  provinceId: null as number | null,
  cityId: null as number | null,
  productType: "زراعی" as AnalyticsProductType,
  chartMode: "count" as AnalyticsChartMode,
  datas: [] as AnalyticsBreakdownItem[],
  totalFilteredProducts: 0,
  totalArea: 0,
  totalAmount: 0,
  grt: null as AnalyticsTopProduct | null,
};

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  ...initialState,
  setProvinceId: (id) => set({ provinceId: id, cityId: null }),
  setCityId: (id) => set({ cityId: id }),
  setProductType: (type) => set({ productType: type }),
  setChartMode: (mode) => set({ chartMode: mode }),
  setStatisticsData: (data) => set(data),
  reset: () => set(initialState),
}));
