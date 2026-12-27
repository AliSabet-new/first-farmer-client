"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

type SpecialSaleTimeRemainingProps = {
  until: string | null | undefined;
  className?: string;
};

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

const toPersianDigits = (value: string | number) =>
  String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);

const padUnit = (value: number) =>
  toPersianDigits(String(Math.max(0, value)).padStart(2, "0"));

type RemainingParts =
  | { ended: true }
  | { ended: false; hours: number; minutes: number; seconds: number };

const getRemainingParts = (until: string, now: number): RemainingParts | null => {
  const end = new Date(until).getTime();
  if (!Number.isFinite(end)) return null;

  const diff = end - now;
  if (diff <= 0) return { ended: true };

  const totalSeconds = Math.floor(diff / 1000);
  return {
    ended: false,
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
};

const TimeUnit = ({ value }: { value: string }) => (
  <span className="inline-flex h-[22px] min-w-8 items-center justify-center whitespace-nowrap rounded-[5px] bg-red-50 px-1 text-[12px] font-extrabold leading-none text-red-600 tabular-nums">
    {value}
  </span>
);

/** Digikala-style remaining time: total hours : minutes : seconds. */
export const SpecialSaleTimeRemaining = ({
  until,
  className = "",
}: SpecialSaleTimeRemainingProps) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!until) return;

    setNow(Date.now());
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, [until]);

  if (!until) return null;

  const parts = getRemainingParts(until, now);
  if (!parts) return null;

  if (parts.ended) {
    return (
      <span
        className={cn(
          "inline-flex h-[22px] items-center text-[11px] font-bold leading-none text-red-600",
          className,
        )}
        dir="rtl"
      >
        تمام شد
      </span>
    );
  }

  const hours = padUnit(parts.hours);
  const minutes = padUnit(parts.minutes);
  const seconds = padUnit(parts.seconds);
  const label = `${hours} : ${minutes} : ${seconds}`;

  return (
    <time
      className={cn("inline-flex h-[22px] items-center gap-0.5", className)}
      dateTime={until}
      dir="ltr"
      aria-label={`زمان باقی‌مانده ${label}`}
    >
      <TimeUnit value={hours} />
      <span className="px-px text-[12px] font-bold leading-none text-red-400" aria-hidden>
        :
      </span>
      <TimeUnit value={minutes} />
      <span className="px-px text-[12px] font-bold leading-none text-red-400" aria-hidden>
        :
      </span>
      <TimeUnit value={seconds} />
    </time>
  );
};
