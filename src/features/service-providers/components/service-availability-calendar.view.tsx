"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarRange, ChevronLeft, ChevronRight } from "lucide-react";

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
  eachYmdInRange,
  formatJalaliYmdShort,
  formatSlotWindowDetail,
  isYmdInRange,
  jalaliDaysCoveredByRange,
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
  /** Farmer preferred / suggested window — painted distinctly from selection. */
  highlightFrom?: JalaliYmd | null;
  highlightTo?: JalaliYmd | null;
  /** Prevent changing selection (e.g. bid must match fixed request window). */
  selectionLocked?: boolean;
  /** Jump month grid to this day when provided. */
  focusDay?: JalaliYmd | null;
  /**
   * When true, OUTAGE / BLOCKED days cannot be selected.
   * Used on the **provider** bid/reschedule calendar (private schedule).
   * Phase 1 farmers never load provider slots — do not wire this for inquiry.
   */
  disableOutageDays?: boolean;
  /**
   * Block selecting days before today.
   * Defaults on for farmer range picking; off for owner calendar paint.
   */
  disablePastDays?: boolean;
};

const STATUS_LABEL: Record<Exclude<CalendarDayState, "UNSET" | "FREE">, string> = {
  BOOKED: "کار",
  BLOCKED: "مسدود",
  OUTAGE: "عدم دسترسی",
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

/** Reserved request window paint — always wins over normal selection green. */
const requestDayClass = ({
  conflict,
  accepted,
  isStart,
  isEnd,
  single,
}: {
  conflict: boolean;
  accepted: boolean;
  isStart: boolean;
  isEnd: boolean;
  single: boolean;
}) => {
  const shape = single
    ? "rounded-xl"
    : cn(
        isStart && isEnd && "rounded-xl",
        isStart && !isEnd && "rounded-s-xl rounded-e-md",
        isEnd && !isStart && "rounded-e-xl rounded-s-md",
        !isStart && !isEnd && "rounded-md",
      );

  if (conflict) {
    return cn(
      shape,
      "bg-gradient-to-b from-amber-200 to-rose-100 text-rose-950",
      "ring-2 ring-rose-400 shadow-[inset_0_0_0_1px_rgba(251,113,133,0.35)]",
    );
  }
  if (accepted) {
    return cn(
      shape,
      "bg-amber-600 text-white shadow-md",
      "ring-2 ring-amber-800/50",
    );
  }
  return cn(
    shape,
    "bg-amber-100 text-amber-950",
    "ring-2 ring-amber-400/90 shadow-[0_0_0_1px_rgba(251,191,36,0.45)]",
  );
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
  highlightFrom = null,
  highlightTo = null,
  selectionLocked = false,
  focusDay = null,
  disableOutageDays = false,
  disablePastDays,
}: Props) => {
  const today = getJalaliToday();
  const blockPast = disablePastDays ?? mode !== "owner-edit";
  const [cursor, setCursor] = useState({
    year: focusDay?.year ?? selectedFrom?.year ?? today.year,
    month: focusDay?.month ?? selectedFrom?.month ?? today.month,
  });

  useEffect(() => {
    if (!focusDay) return;
    setCursor({ year: focusDay.year, month: focusDay.month });
  }, [focusDay?.year, focusDay?.month, focusDay?.day]);

  const cells = useMemo(
    () => buildMonthCells(cursor.year, cursor.month),
    [cursor.year, cursor.month],
  );

  const dayStateMap = useMemo(
    () => buildCalendarDayStateMap(slots, outages),
    [slots, outages],
  );

  /** For BOOKED days: show day-part / clock chip under the day number. */
  const daySlotHintMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const slot of slots) {
      const status = String(slot.status ?? "")
        .trim()
        .toUpperCase();
      if (status !== "BOOKED" && status !== "HELD") continue;
      const detail = formatSlotWindowDetail(slot.startsAt, slot.endsAt);
      const hint = detail.shortLabel ?? "کار";
      for (const day of jalaliDaysCoveredByRange(slot.startsAt, slot.endsAt)) {
        const key = ymdKey(day);
        const prev = map.get(key);
        if (!prev) {
          map.set(key, hint);
        } else if (prev !== hint) {
          map.set(key, "چند نوبت");
        }
      }
    }
    return map;
  }, [slots]);

  const requestRangeLabel = useMemo(() => {
    if (!highlightFrom) return null;
    if (!highlightTo || compareYmd(highlightFrom, highlightTo) === 0) {
      return formatJalaliYmdShort(highlightFrom);
    }
    return `${formatJalaliYmdShort(highlightFrom)} تا ${formatJalaliYmdShort(highlightTo)}`;
  }, [highlightFrom, highlightTo]);

  const selectionMatchesRequest = Boolean(
    highlightFrom &&
      selectedFrom &&
      selectedTo &&
      compareYmd(highlightFrom, selectedFrom) === 0 &&
      compareYmd(highlightTo ?? highlightFrom, selectedTo) === 0,
  );

  const isPastDay = (day: JalaliYmd) => compareYmd(day, today) < 0;

  const canSelectDay = (day: JalaliYmd, state: CalendarDayState) => {
    if (selectionLocked) return false;
    if (blockPast && isPastDay(day)) return false;
    if (mode === "owner-edit") return true;
    if (disableOutageDays && (state === "OUTAGE" || state === "BLOCKED")) {
      return false;
    }
    if (requireFree) return state === "FREE";
    if (mode === "display" || mode === "range-pick") return true;
    return state === "FREE";
  };

  const rangeHitsOutage = (from: JalaliYmd, to: JalaliYmd) => {
    if (!disableOutageDays) return false;
    return eachYmdInRange(from, to).some((d) => {
      const state = dayStateMap.get(ymdKey(d)) ?? "UNSET";
      return state === "OUTAGE" || state === "BLOCKED";
    });
  };

  const handleDayClick = (day: JalaliYmd) => {
    const state = dayStateMap.get(ymdKey(day)) ?? "UNSET";
    onDayPress?.(day, state);

    if (selectionLocked) return;
    if (mode === "display" && !onRangeChange) return;
    if (!canSelectDay(day, state)) return;
    if (!onRangeChange) return;

    // Shared range semantics for request + bid + owner paint:
    // 1st click → that day is both start and end (single-day window).
    // 2nd click on another day → extend inclusive range.
    // 2nd click on same day → clear.
    // Click after a multi-day range → start a new single-day selection.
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
      const nextFrom =
        compareYmd(day, selectedFrom) < 0 ? day : selectedFrom;
      const nextTo =
        compareYmd(day, selectedFrom) < 0 ? selectedFrom : day;
      if (mode !== "owner-edit" && rangeHitsOutage(nextFrom, nextTo)) return;
      onRangeChange(nextFrom, nextTo);
      return;
    }

    // Already have a multi-day range — start fresh on this day.
    onRangeChange(day, day);
  };

  return (
    <div
      className={cn(
        "rounded-3xl border border-emerald-950/8 bg-white p-3 shadow-sm",
        className,
      )}
    >
      {highlightFrom && requestRangeLabel ? (
        <div className="mb-3 overflow-hidden rounded-2xl border border-amber-300/80 bg-gradient-to-l from-amber-50 via-amber-50 to-orange-50 shadow-sm">
          <div className="flex items-start gap-2.5 px-3 py-2.5">
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm">
              <CalendarRange className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wide text-amber-700/90">
                زمان ترجیحی کشاورز
              </p>
              <p className="mt-0.5 text-[13px] font-extrabold leading-snug text-amber-950">
                {requestRangeLabel}
              </p>
              <p className="mt-1 text-[10px] leading-4 text-amber-900/75">
                {selectionLocked
                  ? selectionMatchesRequest
                    ? "همین بازه برای پیشنهاد انتخاب شده — روزهای کهربایی روی تقویم."
                    : "فقط همین بازه قابل پیشنهاد است."
                  : selectionMatchesRequest
                    ? "بازه ترجیحی انتخاب شد (کهربایی) — فقط پیشنهاد است."
                    : "روزهای کهربایی = پیشنهاد کشاورز (هنوز توافق نشده)."}
              </p>
            </div>
            {selectionMatchesRequest ? (
              <span className="shrink-0 rounded-full bg-amber-600 px-2 py-1 text-[9px] font-bold text-white">
                انتخاب شد
              </span>
            ) : (
              <span className="shrink-0 rounded-full bg-amber-200/90 px-2 py-1 text-[9px] font-bold text-amber-950">
                پیشنهاد
              </span>
            )}
          </div>
        </div>
      ) : null}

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

      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} className="min-h-[3.25rem]" />;
          }
          const state = dayStateMap.get(ymdKey(day)) ?? "UNSET";
          const inRange = isYmdInRange(day, selectedFrom, selectedTo);
          const inRequest = isYmdInRange(day, highlightFrom, highlightTo);
          const isEndpoint =
            (selectedFrom != null && compareYmd(day, selectedFrom) === 0) ||
            (selectedTo != null && compareYmd(day, selectedTo) === 0);
          const isRequestStart =
            highlightFrom != null && compareYmd(day, highlightFrom) === 0;
          const requestEnd = highlightTo ?? highlightFrom;
          const isRequestEnd =
            requestEnd != null && compareYmd(day, requestEnd) === 0;
          const requestSingle =
            highlightFrom != null &&
            (highlightTo == null ||
              compareYmd(highlightFrom, highlightTo) === 0);
          const conflict =
            inRequest &&
            (state === "BOOKED" || state === "BLOCKED" || state === "OUTAGE");
          const accepted = inRequest && selectionMatchesRequest;
          const isToday = compareYmd(day, today) === 0;
          const past = blockPast && isPastDay(day);
          const selectable = canSelectDay(day, state);
          const clickDisabled =
            (mode === "range-pick" || Boolean(onRangeChange)) &&
            (selectionLocked || !selectable);
          const dimmed =
            past ||
            ((mode === "range-pick" || Boolean(onRangeChange)) &&
              ((selectionLocked && !inRequest) ||
                (!selectionLocked && !selectable && !inRequest)));
          const statusLabel =
            showStatusLabels &&
            state !== "UNSET" &&
            state !== "FREE" &&
            STATUS_LABEL[state]
              ? state === "BOOKED"
                ? (daySlotHintMap.get(ymdKey(day)) ?? STATUS_LABEL.BOOKED)
                : STATUS_LABEL[state]
              : null;

          return (
            <button
              key={ymdKey(day)}
              type="button"
              disabled={clickDisabled}
              onClick={() => handleDayClick(day)}
              data-day-state={state}
              data-request-day={inRequest ? "1" : undefined}
              data-past={past ? "1" : undefined}
              className={cn(
                "relative flex min-h-[3.5rem] flex-col items-center justify-center gap-0.5 px-0.5 py-1 transition",
                past && !inRequest
                  ? "cursor-not-allowed rounded-xl bg-stone-100/80 text-stone-300 line-through decoration-stone-300"
                  : inRequest
                    ? requestDayClass({
                        conflict,
                        accepted,
                        isStart: isRequestStart,
                        isEnd: isRequestEnd,
                        single: requestSingle,
                      })
                    : cn(
                        "rounded-xl",
                        stateClass(state, inRange, isEndpoint),
                      ),
                isToday &&
                  !inRequest &&
                  !past &&
                  (state === "UNSET" || state === "FREE") &&
                  !isEndpoint &&
                  "ring-2 ring-emerald-500/50",
                dimmed && !past && "cursor-not-allowed opacity-40",
                past && "opacity-50",
                selectionLocked && inRequest && "cursor-default opacity-100",
              )}
            >
              {inRequest ? (
                <span
                  className={cn(
                    "absolute inset-x-1 top-0 h-0.5 rounded-full",
                    conflict
                      ? "bg-rose-500"
                      : accepted
                        ? "bg-white/70"
                        : "bg-amber-500",
                  )}
                />
              ) : null}
              <span
                className={cn(
                  "text-[13px] font-bold leading-none",
                  inRequest && accepted && "text-white",
                  inRequest && !accepted && !conflict && "text-amber-950",
                  !inRequest && isEndpoint && "text-white",
                )}
              >
                {day.day.toLocaleString("fa-IR")}
              </span>
              {inRequest ? (
                <span
                  className={cn(
                    "text-[8px] font-extrabold leading-none tracking-tight",
                    accepted
                      ? "text-amber-50"
                      : conflict
                        ? "text-rose-800"
                        : "text-amber-800",
                  )}
                >
                  {conflict
                    ? STATUS_LABEL[state as Exclude<CalendarDayState, "UNSET" | "FREE">] ??
                      "مشغول"
                    : accepted
                      ? "انتخاب"
                      : "پیشنهاد"}
                </span>
              ) : statusLabel ? (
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

      {mode !== "owner-edit" &&
      (selectedFrom || selectedTo) &&
      !selectionMatchesRequest ? (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-emerald-50/80 px-3 py-2 text-xs text-emerald-950">
          {selectedFrom &&
          selectedTo &&
          compareYmd(selectedFrom, selectedTo) === 0 ? (
            <span>
              روز انتخاب‌شده:{" "}
              <strong>{formatJalaliYmdShort(selectedFrom)}</strong>
            </span>
          ) : (
            <>
              <span>
                از تاریخ:{" "}
                <strong>
                  {selectedFrom ? formatJalaliYmdShort(selectedFrom) : "—"}
                </strong>
              </span>
              <span>
                تا تاریخ:{" "}
                <strong>
                  {selectedTo
                    ? formatJalaliYmdShort(selectedTo)
                    : selectedFrom
                      ? formatJalaliYmdShort(selectedFrom)
                      : "—"}
                </strong>
              </span>
            </>
          )}
        </div>
      ) : null}

      {!hideLegend && (
        <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-stone-600">
          {highlightFrom ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-900">
              <i className="size-3 rounded-sm bg-amber-500 shadow-sm" /> زمان
              ترجیحی
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5 text-stone-400">
            <i className="size-3 rounded-sm border border-dashed border-stone-300 bg-stone-50" />{" "}
            آزاد / خالی
          </span>
          {blockPast ? (
            <span className="inline-flex items-center gap-1.5 text-stone-400">
              <i className="size-3 rounded-sm bg-stone-200" /> گذشته (غیرقابل
              انتخاب)
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <i className="size-3 rounded-sm bg-sky-400" /> کار
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="size-3 rounded-sm bg-stone-300" /> مسدود
          </span>
        </div>
      )}
    </div>
  );
};
