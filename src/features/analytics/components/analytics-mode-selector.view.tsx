"use client";

import type { AnalyticsChartMode } from "@/features/analytics/analytics.types";
import { Hash, Maximize, Scale } from "lucide-react";

import { cn } from "@/lib/utils";

type AnalyticsModeSelectorProps = {
  chartMode: AnalyticsChartMode;
  onChange: (mode: AnalyticsChartMode) => void;
  compact?: boolean;
  hint?: string;
};

const MODES: AnalyticsChartMode[] = ["count", "amount", "area"];

const MODE_LABELS: Record<AnalyticsChartMode, string> = {
  count: "تعداد",
  amount: "تناژ",
  area: "سطح زیر کشت",
};

export const AnalyticsModeSelector = ({
  chartMode,
  onChange,
  compact = false,
  hint,
}: AnalyticsModeSelectorProps) => {
  return (
    <div className="rounded-2xl bg-muted/80 p-1.5">
      {hint ? <p className="px-1 pb-1 text-xs text-muted-foreground">{hint}</p> : null}
      <div className="grid grid-cols-3 gap-2">
        {MODES.map((mode) => {
          const isActive = chartMode === mode;
          const Icon = mode === "count" ? Hash : mode === "amount" ? Scale : Maximize;

          return (
            <button
              key={mode}
              type="button"
              onClick={() => onChange(mode)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-medium transition",
                isActive
                  ? "bg-card text-primary shadow-sm ring-1 ring-primary/15"
                  : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                compact ? "py-2" : "py-3",
              )}
            >
              <span
                className={cn(
                  "rounded-lg p-2",
                  isActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                )}
              >
                <Icon className={compact ? "size-3.5" : "size-4"} />
              </span>
              <span className="font-semibold">{MODE_LABELS[mode]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
