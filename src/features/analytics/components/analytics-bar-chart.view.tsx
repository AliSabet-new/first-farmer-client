"use client";

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  ANALYTICS_CHART_COLORS,
  ANALYTICS_MODE_CONFIG,
  ANALYTICS_OTHER_COLOR,
} from "@/features/analytics/analytics.config";
import type { AnalyticsChartMode } from "@/features/analytics/analytics.types";

type AnalyticsBarChartProps = {
  data: { name: string; value: number }[];
  chartMode: AnalyticsChartMode;
  productType: "زراعی" | "باغی";
};

export const AnalyticsBarChart = ({ data, chartMode, productType }: AnalyticsBarChartProps) => {
  const config = ANALYTICS_MODE_CONFIG[chartMode];
  const colors = data.map((item, index) =>
    item.name === "غیره" ? ANALYTICS_OTHER_COLOR : ANALYTICS_CHART_COLORS[index % ANALYTICS_CHART_COLORS.length],
  );
  const xAxisLabel = productType === "زراعی" ? "مزرعه" : "باغ";

  const renderLabelOnBar = (props: {
    x?: number | string;
    y?: number | string;
    width?: number | string;
    index?: number;
  }) => {
    const { x = 0, y = 0, width = 0, index = 0 } = props;
    const entry = data[index];
    if (!entry) return null;

    const displayValue =
      chartMode === "count" ? entry.value : Number(entry.value).toFixed(1);

    return (
      <text
        x={Number(x) + Number(width) / 2}
        y={Number(y) - 8}
        textAnchor="middle"
        fill="#333"
        fontSize={12}
      >
        {displayValue}
      </text>
    );
  };

  return (
    <div className="min-w-0 space-y-3 overflow-hidden">
      <div className="w-full min-w-0 overflow-hidden">
        <ResponsiveContainer width="100%" height={280}>
        <BarChart
          data={data}
          layout="horizontal"
          margin={{ top: 16, right: 8, left: 0, bottom: 32 }}
        >
          <XAxis
            dataKey="name"
            tick={false}
            label={{
              value: xAxisLabel,
              position: "insideBottom",
              style: { fontSize: 13, fontWeight: "bold", fill: "#444" },
            }}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#333", dx: -10 }}
            label={{
              value: config.yAxisLabel,
              angle: -90,
              position: "insideLeft",
              style: { fontSize: 13, fontWeight: "bold", fill: "#444" },
            }}
          />
          <Tooltip
            formatter={(value) => {
              const numericValue = typeof value === "number" ? value : Number(value ?? 0);
              const displayValue =
                chartMode === "count" ? numericValue : numericValue.toFixed(2);
              return `${displayValue} ${config.unit}`;
            }}
          />
          <Bar dataKey="value" barSize={50} radius={[5, 5, 0, 0]}>
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={colors[index]} />
            ))}
            <LabelList dataKey="value" content={renderLabelOnBar} />
          </Bar>
        </BarChart>
        </ResponsiveContainer>
      </div>

      <ul className="flex min-w-0 flex-wrap justify-center gap-x-3 gap-y-2 rounded-xl border border-border p-2">
        {[...data]
          .sort((a, b) => b.value - a.value)
          .map((entry) => {
            const originalIndex = data.findIndex(
              (item) => item.name === entry.name && item.value === entry.value,
            );

            return (
              <li key={`${entry.name}-${entry.value}`} className="flex items-center gap-2 text-xs font-semibold">
                <span
                  className="size-3 rounded-sm"
                  style={{ backgroundColor: colors[originalIndex] }}
                />
                {entry.name}
              </li>
            );
          })}
      </ul>
    </div>
  );
};
