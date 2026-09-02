"use client";

import { useMemo, useState } from "react";
import { CalendarClock, ChevronLeft, RotateCcw, X } from "lucide-react";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import { PortalBottomSheet } from "@/components/ui/portal-bottom-sheet";
import {
  PERSIAN_MONTHS,
  getJalaliToday,
  getJalaliYearOptions,
  gregorianToJalali,
  jalaliMonthLength,
  jalaliToGregorian,
} from "@/lib/persian-date.utils";
import { cn } from "@/lib/utils";

type JalaliDateTimeParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

type PersianDateTimePickerProps = {
  label: string;
  value?: string | null;
  onChange: (iso: string) => void;
  onClear?: () => void;
  disabled?: boolean;
  minYearOffset?: number;
  maxYearOffset?: number;
  minuteStep?: 1 | 5 | 10 | 15 | 30;
};

const toPartsFromIso = (iso?: string | null): JalaliDateTimeParts | null => {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const jalali = gregorianToJalali(date);
  return {
    year: jalali.year,
    month: jalali.month,
    day: jalali.day,
    hour: date.getHours(),
    minute: date.getMinutes(),
  };
};

const toIsoFromParts = (parts: JalaliDateTimeParts) => {
  const date = jalaliToGregorian(parts.year, parts.month, parts.day);
  date.setHours(parts.hour, parts.minute, 0, 0);
  return date.toISOString();
};

const formatLabel = (iso?: string | null) => {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const PersianDateTimePicker = ({
  label,
  value,
  onChange,
  onClear,
  disabled = false,
  minYearOffset = -2,
  maxYearOffset = 2,
  minuteStep = 1,
}: PersianDateTimePickerProps) => {
  const [open, setOpen] = useState(false);
  const today = getJalaliToday();

  const nowParts = useMemo(() => {
    const now = new Date();
    return {
      year: today.year,
      month: today.month,
      day: today.day,
      hour: now.getHours(),
      minute: now.getMinutes(),
    };
  }, [today]);

  const initial = useMemo(() => toPartsFromIso(value) ?? nowParts, [value, nowParts]);
  const [draft, setDraft] = useState<JalaliDateTimeParts>(initial);

  const yearOptions = useMemo(() => {
    const start = today.year + minYearOffset;
    const end = today.year + maxYearOffset;
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }, [today.year, minYearOffset, maxYearOffset]);

  const maxDay = jalaliMonthLength(draft.year, draft.month);
  const minuteOptions = useMemo(() => {
    const options: number[] = [];
    for (let valueMinute = 0; valueMinute < 60; valueMinute += minuteStep) {
      options.push(valueMinute);
    }
    return options;
  }, [minuteStep]);

  const displayLabel = formatLabel(value);

  const openSheet = () => {
    setDraft(toPartsFromIso(value) ?? nowParts);
    setOpen(true);
  };

  const updateDraft = (next: Partial<JalaliDateTimeParts>) => {
    setDraft((current) => {
      const merged = { ...current, ...next };
      const cap = jalaliMonthLength(merged.year, merged.month);
      if (merged.day > cap) merged.day = cap;
      return merged;
    });
  };

  const handleConfirm = () => {
    onChange(toIsoFromParts(draft));
    setOpen(false);
  };

  return (
    <>
      <div className="space-y-1.5">
        <p className="text-sm font-medium leading-none">{label}</p>
        <MobileSearchPickerRow
          label={label}
          value={displayLabel}
          placeholder="انتخاب تاریخ و ساعت"
          icon={<CalendarClock className="h-5 w-5" />}
          disabled={disabled}
          onClick={openSheet}
        />
        {value && onClear ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-semibold text-destructive disabled:opacity-60"
          >
            <RotateCcw className="size-3" />
            پاک کردن
          </button>
        ) : null}
      </div>

      <PortalBottomSheet
        open={open}
        onOpenChange={setOpen}
        className="max-h-[88vh] overflow-y-auto scrollbar-none"
      >
        <div className="flex flex-col gap-1.5 p-0 text-center">
          <h2 className="text-base font-bold">{label}</h2>
          <p className="text-xs text-muted-foreground">تاریخ و ساعت را با تقویم شمسی انتخاب کنید</p>
        </div>

        <div className="space-y-4 px-1 py-2">
                <div className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-center">
                  <p className="text-xs text-muted-foreground">انتخاب فعلی</p>
                  <p className="mt-1 text-base font-bold text-primary">
                    {draft.day.toLocaleString("fa-IR")} {PERSIAN_MONTHS[draft.month - 1]}{" "}
                    {draft.year.toLocaleString("fa-IR")}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-primary">
                    {draft.hour.toLocaleString("fa-IR", { minimumIntegerDigits: 2 })}:
                    {draft.minute.toLocaleString("fa-IR", { minimumIntegerDigits: 2 })}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">روز</label>
                    <select
                      value={draft.day}
                      onChange={(event) => updateDraft({ day: Number(event.target.value) })}
                      className="h-11 w-full rounded-xl border border-input bg-background px-2 text-center text-sm font-semibold outline-none focus:border-primary"
                    >
                      {Array.from({ length: maxDay }, (_, index) => index + 1).map((optionDay) => (
                        <option key={optionDay} value={optionDay}>
                          {optionDay.toLocaleString("fa-IR")}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">ماه</label>
                    <select
                      value={draft.month}
                      onChange={(event) => updateDraft({ month: Number(event.target.value) })}
                      className="h-11 w-full rounded-xl border border-input bg-background px-2 text-center text-sm font-semibold outline-none focus:border-primary"
                    >
                      {PERSIAN_MONTHS.map((monthName, index) => (
                        <option key={monthName} value={index + 1}>
                          {monthName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">سال</label>
                    <select
                      value={draft.year}
                      onChange={(event) => updateDraft({ year: Number(event.target.value) })}
                      className="h-11 w-full rounded-xl border border-input bg-background px-2 text-center text-sm font-semibold outline-none focus:border-primary"
                    >
                      {(yearOptions.length > 0 ? yearOptions : getJalaliYearOptions(2)).map((optionYear) => (
                        <option key={optionYear} value={optionYear}>
                          {optionYear.toLocaleString("fa-IR")}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">ساعت</label>
                    <select
                      value={draft.hour}
                      onChange={(event) => updateDraft({ hour: Number(event.target.value) })}
                      className="h-11 w-full rounded-xl border border-input bg-background px-2 text-center text-sm font-semibold outline-none focus:border-primary"
                    >
                      {Array.from({ length: 24 }, (_, hour) => hour).map((hour) => (
                        <option key={hour} value={hour}>
                          {hour.toLocaleString("fa-IR", { minimumIntegerDigits: 2 })}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">دقیقه</label>
                    <select
                      value={
                        minuteStep === 1
                          ? draft.minute
                          : draft.minute - (draft.minute % minuteStep)
                      }
                      onChange={(event) => updateDraft({ minute: Number(event.target.value) })}
                      className="h-11 w-full rounded-xl border border-input bg-background px-2 text-center text-sm font-semibold outline-none focus:border-primary"
                    >
                      {minuteOptions.map((minute) => (
                        <option key={minute} value={minute}>
                          {minute.toLocaleString("fa-IR", { minimumIntegerDigits: 2 })}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-border py-3 text-sm font-semibold"
                  >
                    <X className="size-4" />
                    انصراف
                  </button>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={handleConfirm}
                    className={cn(
                      "inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-newreezGreen py-3 text-sm font-bold text-white",
                      disabled && "opacity-60",
                    )}
                  >
                    تایید
                    <ChevronLeft className="size-4" />
                  </button>
            </div>
          </div>
      </PortalBottomSheet>
    </>
  );
};
