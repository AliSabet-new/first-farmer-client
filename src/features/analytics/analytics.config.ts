import type { AnalyticsChartMode } from "@/features/analytics/analytics.types";

export const ANALYTICS_CHART_COLORS = ["#90353C", "#6E8E83", "#E47E00", "#1A4770", "#55742E"] as const;

export const ANALYTICS_OTHER_COLOR = "#111111";

export const ANALYTICS_MODE_CONFIG: Record<
  AnalyticsChartMode,
  { label: string; unit: string; yAxisLabel: string }
> = {
  count: { label: "تعداد", unit: "عدد", yAxisLabel: "تعداد" },
  amount: { label: "تناژ", unit: "تن", yAxisLabel: "تن" },
  area: { label: "سطح زیر کشت", unit: "هکتار", yAxisLabel: "هکتار" },
};

export const ANALYTICS_CHART_TITLES: Record<AnalyticsChartMode, string> = {
  count: "تعداد ثبت‌های فروش به تفکیک محصول",
  amount: "میزان عرضه محصولات (تن)",
  area: "مساحت اعلام‌شده واحدهای عرضه (هکتار)",
};

export const ANALYTICS_CHART_HELPERS: Record<AnalyticsChartMode, string> = {
  count: "این نمودار بر اساس تعداد محصولات ثبت‌شده برای فروش نمایش داده می‌شود.",
  amount: "مجموع وزن محصولات ثبت‌شده برای فروش در این منطقه.",
  area: "مساحت اعلام‌شده توسط فروشندگان و لزوماً نشان‌دهنده سطح زیر کشت واقعی نیست.",
};
