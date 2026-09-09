import {
  gregorianToJalali,
  isoFromJalali,
  jalaliMonthLength,
  jalaliToGregorian,
} from "@/lib/persian-date.utils";
import type {
  CalendarDayState,
  ServiceAvailabilitySlot,
  ServiceEquipmentOutage,
} from "@/features/service-providers/types";

export type JalaliYmd = { year: number; month: number; day: number };

export const ymdKey = (ymd: JalaliYmd) =>
  `${ymd.year}-${String(ymd.month).padStart(2, "0")}-${String(ymd.day).padStart(2, "0")}`;

export const parseYmdKey = (key: string): JalaliYmd | null => {
  const [y, m, d] = key.split("-").map(Number);
  if (!y || !m || !d) return null;
  return { year: y, month: m, day: d };
};

export const startOfLocalDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);

export const endOfLocalDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

/** Parse API timestamps (ISO or MySQL DATETIME) into a valid Date. */
export const parseSlotInstant = (value: string | Date | null | undefined): Date | null => {
  if (value == null) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const raw = String(value).trim();
  if (!raw) return null;

  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(raw)) {
    // MySQL DATETIME without TZ — treat as UTC wall clock (matches server toISOString storage).
    const asUtc = new Date(raw.replace(" ", "T") + "Z");
    if (!Number.isNaN(asUtc.getTime())) return asUtc;
  }

  const direct = new Date(raw);
  if (!Number.isNaN(direct.getTime())) return direct;

  const loose = new Date(raw.replace(" ", "T"));
  return Number.isNaN(loose.getTime()) ? null : loose;
};

/** Inclusive day start ISO for a Jalali date (local midnight). */
export const jalaliDayStartIso = (ymd: JalaliYmd) => {
  const g = jalaliToGregorian(ymd.year, ymd.month, ymd.day);
  return startOfLocalDay(g).toISOString();
};

/** Exclusive next-day midnight ISO (common slot end). */
export const jalaliDayEndExclusiveIso = (ymd: JalaliYmd) => {
  const g = jalaliToGregorian(ymd.year, ymd.month, ymd.day);
  const next = new Date(g.getFullYear(), g.getMonth(), g.getDate() + 1, 0, 0, 0, 0);
  return next.toISOString();
};

export const isoToJalaliYmd = (iso: string): JalaliYmd | null => {
  const date = parseSlotInstant(iso);
  if (!date) return null;
  return gregorianToJalali(date);
};

export const compareYmd = (a: JalaliYmd, b: JalaliYmd) => {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
};

export const eachYmdInRange = (from: JalaliYmd, to: JalaliYmd): JalaliYmd[] => {
  const lo = compareYmd(from, to) <= 0 ? from : to;
  const hi = compareYmd(from, to) <= 0 ? to : from;
  const out: JalaliYmd[] = [];
  let cursor = startOfLocalDay(jalaliToGregorian(lo.year, lo.month, lo.day));
  const end = startOfLocalDay(jalaliToGregorian(hi.year, hi.month, hi.day));
  while (cursor.getTime() <= end.getTime()) {
    out.push(gregorianToJalali(cursor));
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1);
  }
  return out;
};

/**
 * Inclusive Jalali days covered by [startsAt, endsAt) (exclusive end).
 * Walks local midnights so TZ / MySQL DATETIME quirks don't drop FREE days.
 */
export const jalaliDaysCoveredByRange = (
  startsAt: string,
  endsAt: string,
): JalaliYmd[] => {
  const fromDate = parseSlotInstant(startsAt);
  const endExclusive = parseSlotInstant(endsAt);
  if (!fromDate || !endExclusive) return [];
  if (endExclusive.getTime() <= fromDate.getTime()) return [];

  const out: JalaliYmd[] = [];
  let cursor = startOfLocalDay(fromDate);
  // Safety cap: never walk more than ~2 years
  for (let i = 0; i < 800 && cursor.getTime() < endExclusive.getTime(); i += 1) {
    out.push(gregorianToJalali(cursor));
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1);
  }
  return out;
};

const STATE_PRIORITY: Record<CalendarDayState, number> = {
  UNSET: 0,
  FREE: 1,
  BOOKED: 2,
  BLOCKED: 3,
  OUTAGE: 4,
};

const normalizeSlotStatus = (
  status: string | null | undefined,
): Exclude<CalendarDayState, "UNSET"> | null => {
  const value = String(status ?? "")
    .trim()
    .toUpperCase();
  if (value === "FREE") return "FREE";
  if (value === "BOOKED" || value === "HELD") return "BOOKED";
  if (value === "BLOCKED") return "BLOCKED";
  return null;
};

/** Precompute day → status for the whole month grid (free / job / blocked / outage). */
export const buildCalendarDayStateMap = (
  slots: ServiceAvailabilitySlot[],
  outages: ServiceEquipmentOutage[] = [],
): Map<string, CalendarDayState> => {
  const map = new Map<string, CalendarDayState>();

  const paint = (ymd: JalaliYmd, state: Exclude<CalendarDayState, "UNSET">) => {
    const key = ymdKey(ymd);
    const prev = map.get(key) ?? "UNSET";
    if (STATE_PRIORITY[state] >= STATE_PRIORITY[prev]) {
      map.set(key, state);
    }
  };

  for (const slot of slots) {
    const state = normalizeSlotStatus(slot.status);
    if (!state) continue;
    for (const day of jalaliDaysCoveredByRange(slot.startsAt, slot.endsAt)) {
      paint(day, state);
    }
  }

  for (const outage of outages) {
    if (String(outage.status).toUpperCase() !== "ACTIVE") continue;
    for (const day of jalaliDaysCoveredByRange(outage.startsAt, outage.endsAt)) {
      paint(day, "OUTAGE");
    }
  }

  return map;
};

export const dayStateForDate = (
  ymd: JalaliYmd,
  slots: ServiceAvailabilitySlot[],
  outages: ServiceEquipmentOutage[] = [],
): CalendarDayState => {
  return buildCalendarDayStateMap(slots, outages).get(ymdKey(ymd)) ?? "UNSET";
};

/** True when the day's *effective* paint is FREE (not HELD/BOOKED/BLOCKED/OUTAGE). */
export const dayHasFreeCapacity = (
  ymd: JalaliYmd,
  slots: ServiceAvailabilitySlot[],
  outages: ServiceEquipmentOutage[] = [],
) => {
  return dayStateForDate(ymd, slots, outages) === "FREE";
};

/** Every day in [from, to] inclusive is effectively FREE (bid-able). */
export const rangeIsEffectivelyFree = (
  from: JalaliYmd,
  to: JalaliYmd,
  slots: ServiceAvailabilitySlot[],
  outages: ServiceEquipmentOutage[] = [],
) => {
  const map = buildCalendarDayStateMap(slots, outages);
  return eachYmdInRange(from, to).every(
    (day) => (map.get(ymdKey(day)) ?? "UNSET") === "FREE",
  );
};

export const buildMonthCells = (year: number, month: number) => {
  const length = jalaliMonthLength(year, month);
  const first = jalaliToGregorian(year, month, 1);
  // JS: 0=Sun … 6=Sat. Persian week starts Saturday.
  const weekday = first.getDay(); // 0 Sun
  const leading = (weekday + 1) % 7; // Sat=0
  const cells: Array<JalaliYmd | null> = [];
  for (let i = 0; i < leading; i += 1) cells.push(null);
  for (let day = 1; day <= length; day += 1) {
    cells.push({ year, month, day });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
};

export const shiftJalaliMonth = (year: number, month: number, delta: number) => {
  let y = year;
  let m = month + delta;
  while (m < 1) {
    m += 12;
    y -= 1;
  }
  while (m > 12) {
    m -= 12;
    y += 1;
  }
  return { year: y, month: m };
};

export const isYmdInRange = (day: JalaliYmd, from: JalaliYmd | null, to: JalaliYmd | null) => {
  if (!from) return false;
  if (!to) return compareYmd(day, from) === 0;
  const lo = compareYmd(from, to) <= 0 ? from : to;
  const hi = compareYmd(from, to) <= 0 ? to : from;
  return compareYmd(day, lo) >= 0 && compareYmd(day, hi) <= 0;
};

export const formatJalaliYmdShort = (ymd: JalaliYmd) => {
  const iso = isoFromJalali(ymd.year, ymd.month, ymd.day);
  return new Date(iso + "T12:00:00").toLocaleDateString("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};
