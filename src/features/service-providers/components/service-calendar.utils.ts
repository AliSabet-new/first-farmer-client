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

/** Start of today (local) as ISO — for calendar slot fetches. */
export const jalaliTodayStartIso = () => {
  const today = gregorianToJalali(new Date());
  return jalaliDayStartIso(today);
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

/** Move a Jalali day by ±N days (walks Gregorian midnights, DST-safe). */
export const shiftYmd = (ymd: JalaliYmd, days: number): JalaliYmd => {
  const g = jalaliToGregorian(ymd.year, ymd.month, ymd.day);
  const moved = new Date(g.getFullYear(), g.getMonth(), g.getDate() + days);
  return gregorianToJalali(moved);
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

/** Inclusive Jalali bounds for an API [from, to) window. */
export const isoRangeToInclusiveYmd = (
  from?: string | null,
  to?: string | null,
): { from: JalaliYmd; to: JalaliYmd } | null => {
  if (from && to) {
    const days = jalaliDaysCoveredByRange(from, to);
    if (days.length === 0) return null;
    return { from: days[0]!, to: days[days.length - 1]! };
  }
  if (from) {
    const day = isoToJalaliYmd(from);
    return day ? { from: day, to: day } : null;
  }
  return null;
};

/** True when any day in range is OUTAGE / BLOCKED (provider unavailable). */
export const rangeConflictsWithOutage = (
  from: JalaliYmd,
  to: JalaliYmd,
  slots: ServiceAvailabilitySlot[],
  outages: ServiceEquipmentOutage[] = [],
) => {
  const days = eachYmdInRange(from, to);
  if (days.length === 0) return false;
  const map = buildCalendarDayStateMap(slots, outages);
  return days.some((day) => {
    const state = map.get(ymdKey(day));
    return state === "OUTAGE" || state === "BLOCKED";
  });
};

/**
 * Interval overlap with BOOKED / HELD / BLOCKED slots or ACTIVE outages.
 * Same-day multi-job is allowed when proposed windows do not overlap.
 */
export const isoRangeConflictsWithBusy = (
  fromIso?: string | null,
  toIso?: string | null,
  slots: ServiceAvailabilitySlot[] = [],
  outages: ServiceEquipmentOutage[] = [],
) => {
  const from = parseSlotInstant(fromIso)?.getTime();
  const to = parseSlotInstant(toIso)?.getTime();
  if (from == null || to == null || to <= from) return true;

  for (const slot of slots) {
    const status = String(slot.status ?? "")
      .trim()
      .toUpperCase();
    if (status !== "BOOKED" && status !== "HELD" && status !== "BLOCKED") continue;
    const start = parseSlotInstant(slot.startsAt)?.getTime();
    const end = parseSlotInstant(slot.endsAt)?.getTime();
    if (start == null || end == null) continue;
    if (start < to && end > from) return true;
  }

  for (const outage of outages) {
    if (String(outage.status).toUpperCase() !== "ACTIVE") continue;
    const start = parseSlotInstant(outage.startsAt)?.getTime();
    const end = parseSlotInstant(outage.endsAt)?.getTime();
    if (start == null || end == null) continue;
    if (start < to && end > from) return true;
  }

  return false;
};

/**
 * Day-range busy check using actual slot intervals (full local days),
 * not day-paint exclusivity — a morning BOOKED does not close the afternoon.
 */
export const rangeConflictsWithBusy = (
  from: JalaliYmd,
  to: JalaliYmd,
  slots: ServiceAvailabilitySlot[],
  outages: ServiceEquipmentOutage[] = [],
) => {
  return isoRangeConflictsWithBusy(
    jalaliDayStartIso(from),
    jalaliDayEndExclusiveIso(to),
    slots,
    outages,
  );
};

/** Morning / afternoon / full-day slices for multi-job scheduling. */
export type ServiceDayPart = "MORNING" | "AFTERNOON" | "FULL_DAY";

export const SERVICE_DAY_PARTS: ServiceDayPart[] = [
  "MORNING",
  "AFTERNOON",
  "FULL_DAY",
];

export const SERVICE_DAY_PART_LABELS: Record<ServiceDayPart, string> = {
  MORNING: "صبح (۶–۱۲)",
  AFTERNOON: "بعدازظهر (۱۲–۱۸)",
  FULL_DAY: "تمام روز",
};

export const SERVICE_DAY_PART_SHORT_LABELS: Record<ServiceDayPart, string> = {
  MORNING: "صبح",
  AFTERNOON: "بعدازظهر",
  FULL_DAY: "تمام روز",
};

/** Infer morning / afternoon / full-day from a stored slot window. */
export const inferServiceDayPart = (
  startsAt?: string | null,
  endsAt?: string | null,
): ServiceDayPart | null => {
  const from = parseSlotInstant(startsAt ?? null);
  const to = parseSlotInstant(endsAt ?? null);
  if (!from || !to || to.getTime() <= from.getTime()) return null;

  const sameLocalDay =
    from.getFullYear() === to.getFullYear() &&
    from.getMonth() === to.getMonth() &&
    from.getDate() === to.getDate();

  const exclusiveNextMidnight =
    to.getHours() === 0 &&
    to.getMinutes() === 0 &&
    to.getSeconds() === 0 &&
    to.getMilliseconds() === 0 &&
    from.getHours() === 0 &&
    from.getMinutes() === 0 &&
    from.getSeconds() === 0 &&
    from.getMilliseconds() === 0 &&
    to.getTime() - from.getTime() === 86400000;

  if (exclusiveNextMidnight) return "FULL_DAY";

  if (!sameLocalDay) return null;

  const startH = from.getHours() + from.getMinutes() / 60;
  const endH = to.getHours() + to.getMinutes() / 60;

  if (startH >= 5.5 && startH <= 6.5 && endH >= 11.5 && endH <= 12.5) {
    return "MORNING";
  }
  if (startH >= 11.5 && startH <= 12.5 && endH >= 17.5 && endH <= 18.5) {
    return "AFTERNOON";
  }
  if (startH === 0 && endH === 0 && to.getDate() === from.getDate() + 1) {
    return "FULL_DAY";
  }
  return null;
};

/** Human label for a calendar slot: day-part or timed range. */
export const formatSlotWindowDetail = (
  startsAt?: string | null,
  endsAt?: string | null,
): { part: ServiceDayPart | null; label: string | null; shortLabel: string | null } => {
  const part = inferServiceDayPart(startsAt, endsAt);
  if (part) {
    return {
      part,
      label: SERVICE_DAY_PART_LABELS[part],
      shortLabel: SERVICE_DAY_PART_SHORT_LABELS[part],
    };
  }

  const from = parseSlotInstant(startsAt ?? null);
  const to = parseSlotInstant(endsAt ?? null);
  if (!from || !to) return { part: null, label: null, shortLabel: null };

  const dayFmt = (d: Date) =>
    d.toLocaleDateString("fa-IR-u-ca-persian", {
      month: "short",
      day: "numeric",
    });
  const clockFmt = (d: Date) =>
    d.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });

  const sameDay =
    from.getFullYear() === to.getFullYear() &&
    from.getMonth() === to.getMonth() &&
    from.getDate() === to.getDate();

  if (sameDay) {
    const label = `${dayFmt(from)}، ${clockFmt(from)}–${clockFmt(to)}`;
    return {
      part: null,
      label,
      shortLabel: `${clockFmt(from)}–${clockFmt(to)}`,
    };
  }

  // Exclusive midnight end → last included day
  let endInclusive = to;
  if (
    to.getHours() === 0 &&
    to.getMinutes() === 0 &&
    to.getSeconds() === 0
  ) {
    endInclusive = new Date(
      to.getFullYear(),
      to.getMonth(),
      to.getDate() - 1,
    );
  }
  const label = `${dayFmt(from)} تا ${dayFmt(endInclusive)}`;
  return { part: null, label, shortLabel: label };
};

/** Local wall-clock window for one Jalali day + day-part. */
export const jalaliDayPartWindow = (
  ymd: JalaliYmd,
  part: ServiceDayPart,
): { from: string; to: string } => {
  const g = jalaliToGregorian(ymd.year, ymd.month, ymd.day);
  if (part === "MORNING") {
    return {
      from: new Date(g.getFullYear(), g.getMonth(), g.getDate(), 6, 0, 0, 0).toISOString(),
      to: new Date(g.getFullYear(), g.getMonth(), g.getDate(), 12, 0, 0, 0).toISOString(),
    };
  }
  if (part === "AFTERNOON") {
    return {
      from: new Date(g.getFullYear(), g.getMonth(), g.getDate(), 12, 0, 0, 0).toISOString(),
      to: new Date(g.getFullYear(), g.getMonth(), g.getDate(), 18, 0, 0, 0).toISOString(),
    };
  }
  return {
    from: jalaliDayStartIso(ymd),
    to: jalaliDayEndExclusiveIso(ymd),
  };
};

/**
 * Multi-day picks always use full days (midnight→midnight).
 * Single-day picks honor morning / afternoon / full-day.
 */
export const jalaliRangeToPartWindow = (
  from: JalaliYmd,
  to: JalaliYmd,
  part: ServiceDayPart,
): { from: string; to: string } => {
  if (compareYmd(from, to) !== 0) {
    return {
      from: jalaliDayStartIso(from),
      to: jalaliDayEndExclusiveIso(to),
    };
  }
  return jalaliDayPartWindow(from, part);
};

/** BOOKED / HELD slots that touch a Jalali day (for provider day agenda). */
export const slotsTouchingYmd = (
  ymd: JalaliYmd,
  slots: ServiceAvailabilitySlot[],
): ServiceAvailabilitySlot[] => {
  const dayStart = parseSlotInstant(jalaliDayStartIso(ymd))?.getTime();
  const dayEnd = parseSlotInstant(jalaliDayEndExclusiveIso(ymd))?.getTime();
  if (dayStart == null || dayEnd == null) return [];
  return slots
    .filter((slot) => {
      const status = String(slot.status ?? "")
        .trim()
        .toUpperCase();
      if (status !== "BOOKED" && status !== "HELD") return false;
      const start = parseSlotInstant(slot.startsAt)?.getTime();
      const end = parseSlotInstant(slot.endsAt)?.getTime();
      if (start == null || end == null) return false;
      return start < dayEnd && end > dayStart;
    })
    .sort(
      (a, b) =>
        (parseSlotInstant(a.startsAt)?.getTime() ?? 0) -
        (parseSlotInstant(b.startsAt)?.getTime() ?? 0),
    );
};

/** Every day in [from, to] inclusive is effectively FREE. */
export const rangeIsEffectivelyFree = (
  from: JalaliYmd,
  to: JalaliYmd,
  slots: ServiceAvailabilitySlot[],
  outages: ServiceEquipmentOutage[] = [],
) => {
  const days = eachYmdInRange(from, to);
  if (days.length === 0) return false;
  const map = buildCalendarDayStateMap(slots, outages);
  return days.every((day) => map.get(ymdKey(day)) === "FREE");
};

/**
 * True when the calendar days covered by [fromIso, toIso) are all FREE.
 * Day-granular on purpose — matches the painted calendar the provider sees.
 */
export const isoRangeIsCoveredByFreeSlots = (
  fromIso?: string | null,
  toIso?: string | null,
  slots: ServiceAvailabilitySlot[] = [],
  outages: ServiceEquipmentOutage[] = [],
) => {
  const range = isoRangeToInclusiveYmd(fromIso, toIso);
  if (!range) return false;
  return rangeIsEffectivelyFree(range.from, range.to, slots, outages);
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

export const ymdRangesEqual = (
  a: { from: JalaliYmd; to: JalaliYmd } | null | undefined,
  from: JalaliYmd | null,
  to: JalaliYmd | null,
) => {
  if (!a || !from || !to) return false;
  return compareYmd(a.from, from) === 0 && compareYmd(a.to, to) === 0;
};
