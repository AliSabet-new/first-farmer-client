"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  PERSIAN_MONTHS,
  getJalaliToday,
} from "@/lib/persian-date.utils";
import { cn } from "@/lib/utils";
import type {
  CalendarDayState,
  ServiceAvailabilitySlot,
  ServiceEquipmentOutage,
} from "@/features/service-providers/types";
import {
  buildCalendarDayStateMap,
  buildMonthCells,
  compareYmd,
  dayHasFreeCapacity,
  formatJalaliYmdShort,
  isYmdInRange,
  shiftJalaliMonth,
  ymdKey,
  type JalaliYmd,
} from "@/features/service-providers/components/service-calendar.utils";

const WEEKDAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"] as const;

export type ServiceAvailabilityCalendarMode = "display" | "range-pick" | "owner-edit";

type Props = {
  mode: ServiceAvailabilityCalendarMode;
  slots?: ServiceAvailabilitySlot[];
  outages?: ServiceEquipmentOutage[];
  /** When true, only days with FREE capacity are selectable */
  requireFree?: boolean;
  selectedFrom?: JalaliYmd | null;
  selectedTo?: JalaliYmd | null;
  onRangeChange?: (from: JalaliYmd | null, to: JalaliYmd | null) => void;
  onDayPress?: (day: JalaliYmd, state: CalendarDayState) => void;
  className?: string;
  /** Hide legend */
  hideLegend?: boolean;
  /** Show short status text under the day number */
  showStatusLabels?: boolean;
};

const STATUS_LABEL: Record<Exclude<CalendarDayState, "UNSET" | "FREE">, string> = {
  BOOKED: "کار",
  BLOCKED: "مسدود",
  OUTAGE: "خرابی",
};

const stateClass = (
  state: CalendarDayState,
  inRange: boolean,
  isEndpoint: boolean,
) => {
  if (isEndpoint) {
    return "bg-emerald-800 text-white shadow-sm ring-2 ring-emerald-950/40";
  }
  switch (state) {
    case "FREE":
      // Free capacity looks empty — only busy/blocked/outage need a mark.
      return inRange
        ? "bg-emerald-50 text-emerald-950 ring-1 ring-dashed ring-emerald-300"
        : "bg-stone-50/80 text-stone-400 ring-1 ring-dashed ring-stone-200";
    case "BOOKED":
      return inRange
        ? "bg-sky-200 text-sky-950 ring-1 ring-sky-400/70"
        : "bg-sky-100 text-sky-900 ring-1 ring-sky-300";
    case "BLOCKED":
      return inRange
        ? "bg-stone-300 text-stone-900 ring-1 ring-stone-400/70"
        : "bg-stone-200 text-stone-800 ring-1 ring-stone-300";
    case "OUTAGE":
      return inRange
        ? "bg-rose-200 text-rose-950 ring-1 ring-rose-400/70"
        : "bg-rose-100 text-rose-900 ring-1 ring-rose-300";
    default:
      return inRange
        ? "bg-emerald-50 text-emerald-950 ring-1 ring-dashed ring-emerald-300"
        : "bg-stone-50/80 text-stone-400 ring-1 ring-dashed ring-stone-200";
  }
};

export const ServiceAvailabilityCalendar = ({
  mode,
  slots = [],
  outages = [],
  requireFree = false,
  selectedFrom = null,
  selectedTo = null,
  onRangeChange,
  onDayPress,
  className,
  hideLegend = false,
  showStatusLabels = mode === "owner-edit" || mode === "display",
}: Props) => {
  const today = getJalaliToday();
  const [cursor, setCursor] = useState({ year: today.year, month: today.month });

  const cells = useMemo(
    () => buildMonthCells(cursor.year, cursor.month),
    [cursor.year, cursor.month],
  );

  const dayStateMap = useMemo(
    () => buildCalendarDayStateMap(slots, outages),
    [slots, outages],
  );

  const canSelectDay = (day: JalaliYmd, state: CalendarDayState) => {
    if (mode === "owner-edit") return true;
    if (requireFree) return dayHasFreeCapacity(day, slots, outages);
    if (mode === "display" || mode === "range-pick") return true;
    return state === "FREE";
  };

  const handleDayClick = (day: JalaliYmd) => {
    const state = dayStateMap.get(ymdKey(day)) ?? "UNSET";
    onDayPress?.(day, state);

    if (mode === "display" && !onRangeChange) return;
    if (!canSelectDay(day, state)) return;
    if (!onRangeChange) return;

    // Owner paint: first tap = that day. Second tap on another day = range.
    // Tapping the same single day again clears the selection.
    if (mode === "owner-edit") {
      if (!selectedFrom) {
        onRangeChange(day, day);
        return;
      }
      const singleDay =
        !selectedTo || compareYmd(selectedFrom, selectedTo) === 0;
      if (singleDay) {
        if (compareYmd(day, selectedFrom) === 0) {
          onRangeChange(null, null);
          return;
        }
        if (compareYmd(day, selectedFrom) < 0) {
          onRangeChange(day, selectedFrom);
          return;
        }
        onRangeChange(selectedFrom, day);
        return;
      }
      onRangeChange(day, day);
      return;
    }

    if (!selectedFrom || (selectedFrom && selectedTo)) {
      onRangeChange(day, null);
      return;
    }

    if (compareYmd(day, selectedFrom) < 0) {
      onRangeChange(day, selectedFrom);
      return;
    }
    onRangeChange(selectedFrom, day);
  };

  return (
    <div
      className={cn(
        "rounded-3xl border border-emerald-950/8 bg-white p-3 shadow-sm",
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-full border border-emerald-950/8 text-emerald-900"
          onClick={() => setCursor((c) => shiftJalaliMonth(c.year, c.month, -1))}
          aria-label="ماه قبل"
        >
          <ChevronRight className="size-4" />
        </button>
        <p className="text-sm font-bold text-emerald-950">
          {PERSIAN_MONTHS[cursor.month - 1]}{" "}
          {cursor.year.toLocaleString("fa-IR")}
        </p>
        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-full border border-emerald-950/8 text-emerald-900"
          onClick={() => setCursor((c) => shiftJalaliMonth(c.year, c.month, 1))}
          aria-label="ماه بعد"
        >
          <ChevronLeft className="size-4" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-stone-500">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} className="min-h-[3.25rem]" />;
          }
          const state = dayStateMap.get(ymdKey(day)) ?? "UNSET";
          const inRange = isYmdInRange(day, selectedFrom, selectedTo);
          const isEndpoint =
            (selectedFrom != null && compareYmd(day, selectedFrom) === 0) ||
            (selectedTo != null && compareYmd(day, selectedTo) === 0);
          const isToday = compareYmd(day, today) === 0;
          const selectable = canSelectDay(day, state);
          const pickDisabled = mode === "range-pick" && !selectable;
          const statusLabel =
            showStatusLabels &&
            state !== "UNSET" &&
            state !== "FREE" &&
            STATUS_LABEL[state]
              ? STATUS_LABEL[state]
              : null;

          return (
            <button
              key={ymdKey(day)}
              type="button"
              disabled={pickDisabled}
              onClick={() => handleDayClick(day)}
              data-day-state={state}
              className={cn(
                "relative flex min-h-[3.35rem] flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 transition",
                stateClass(state, inRange, isEndpoint),
                isToday &&
                  (state === "UNSET" || state === "FREE") &&
                  !isEndpoint &&
                  "ring-2 ring-emerald-500/50",
                pickDisabled && "cursor-not-allowed opacity-55",
              )}
            >
              <span
                className={cn(
                  "text-[13px] font-bold leading-none",
                  isEndpoint && "text-white",
                )}
              >
                {day.day.toLocaleString("fa-IR")}
              </span>
              {statusLabel ? (
                <span
                  className={cn(
                    "text-[9px] font-extrabold leading-none tracking-tight",
                    isEndpoint
                      ? "text-white"
                      : state === "BOOKED"
                        ? "text-sky-800"
                        : state === "OUTAGE"
                          ? "text-rose-800"
                          : "text-stone-700",
                  )}
                >
                  {statusLabel}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {mode !== "owner-edit" && (selectedFrom || selectedTo) ? (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-emerald-50/80 px-3 py-2 text-xs text-emerald-950">
          <span>
            از تاریخ:{" "}
            <strong>
              {selectedFrom ? formatJalaliYmdShort(selectedFrom) : "—"}
            </strong>
          </span>
          <span>
            تا تاریخ:{" "}
            <strong>
              {selectedTo ? formatJalaliYmdShort(selectedTo) : "—"}
            </strong>
          </span>
        </div>
      ) : null}

      {!hideLegend && (
        <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-stone-600">
          <span className="inline-flex items-center gap-1.5 text-stone-400">
            <i className="size-3 rounded-sm border border-dashed border-stone-300 bg-stone-50" />{" "}
            آزاد / خالی
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="size-3 rounded-sm bg-sky-400" /> کار
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="size-3 rounded-sm bg-stone-300" /> مسدود
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="size-3 rounded-sm bg-rose-400" /> خرابی
          </span>
        </div>
      )}
    </div>
  );
};
