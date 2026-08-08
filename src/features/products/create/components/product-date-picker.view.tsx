"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, X } from "lucide-react";

import { MobileSearchPickerRow } from "@/components/mobile-search-picker";
import { RequiredMark } from "@/components/required-mark";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  PERSIAN_MONTHS,
  formatJalaliLabel,
  getJalaliToday,
  getJalaliYearOptions,
  gregorianToJalali,
  isoFromJalali,
  jalaliMonthLength,
  parseIsoDate,
} from "@/lib/persian-date.utils";

type ProductDatePickerProps = {
  label?: string;
  value?: string;
  onChange: (iso: string) => void;
  onClear?: () => void;
  disabled?: boolean;
  minYearOffset?: number;
  maxYearOffset?: number;
  required?: boolean;
};

export const ProductDatePicker = ({
  label,
  value,
  onChange,
  onClear,
  disabled = false,
  minYearOffset = -2,
  maxYearOffset = 2,
  required = false,
}: ProductDatePickerProps) => {
  const [open, setOpen] = useState(false);
  const today = getJalaliToday();

  const initial = useMemo(() => {
    const parsed = parseIsoDate(value);
    return parsed ? gregorianToJalali(parsed) : today;
  }, [value, today]);

  const [year, setYear] = useState(initial.year);
  const [month, setMonth] = useState(initial.month);
  const [day, setDay] = useState(initial.day);

  useEffect(() => {
    if (!open) return;
    const parsed = parseIsoDate(value);
    const next = parsed ? gregorianToJalali(parsed) : today;
    setYear(next.year);
    setMonth(next.month);
    setDay(next.day);
  }, [open, value, today]);

  const yearOptions = useMemo(() => {
    const start = today.year + minYearOffset;
    const end = today.year + maxYearOffset;
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }, [today.year, minYearOffset, maxYearOffset]);

  const maxDay = jalaliMonthLength(year, month);

  useEffect(() => {
    if (day > maxDay) setDay(maxDay);
  }, [day, maxDay]);

  const displayLabel = formatJalaliLabel(value);
  const pickerLabel = label?.trim() || "تاریخ";

  const handleConfirm = () => {
    onChange(isoFromJalali(year, month, day));
    setOpen(false);
  };

  return (
    <>
      <div className="space-y-1.5">
        {label?.trim() ? (
          <p className="text-sm font-medium leading-none">
            {label}
            {required ? <RequiredMark /> : null}
          </p>
        ) : null}
        <MobileSearchPickerRow
          label={pickerLabel}
          value={displayLabel}
          placeholder="انتخاب تاریخ"
          icon={<CalendarDays className="h-5 w-5" />}
          disabled={disabled}
          onClick={() => setOpen(true)}
        />
        {value && onClear ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onClear}
            className="text-xs font-semibold text-destructive disabled:opacity-60"
          >
            پاک کردن تاریخ
          </button>
        ) : null}
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          overlayClassName="z-[300]"
          className="z-[310] mx-auto max-h-[85vh] max-w-md rounded-t-2xl"
        >
          <SheetHeader className="text-center">
            <SheetTitle className="text-base font-bold">{pickerLabel}</SheetTitle>
            <SheetDescription className="text-xs">تاریخ شمسی را انتخاب کنید</SheetDescription>
          </SheetHeader>

          <div className="space-y-4 px-1 py-2">
            <div className="rounded-2xl border border-primary/15 bg-primary/5 px-4 py-3 text-center">
              <p className="text-xs text-muted-foreground">تاریخ انتخابی</p>
              <p className="mt-1 text-base font-bold text-primary">
                {day.toLocaleString("fa-IR")} {PERSIAN_MONTHS[month - 1]} {year.toLocaleString("fa-IR")}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">روز</label>
                <select
                  value={day}
                  disabled={disabled}
                  onChange={(event) => setDay(Number(event.target.value))}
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
                  value={month}
                  disabled={disabled}
                  onChange={(event) => setMonth(Number(event.target.value))}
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
                  value={year}
                  disabled={disabled}
                  onChange={(event) => setYear(Number(event.target.value))}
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
                  "flex-1 rounded-xl bg-newreezGreen py-3 text-sm font-bold text-white",
                  "inline-flex items-center justify-center gap-1",
                )}
              >
                تایید
                <ChevronLeft className="size-4" />
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};
