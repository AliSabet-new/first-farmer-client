"use client";

import { useEffect, useState } from "react";

type SpecialSaleTimeRemainingProps = {
  until: string | null | undefined;
  className?: string;
};

const toPersianNum = (num: number) =>
  String(num).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] ?? digit);

const formatRemainingLabel = (until: string, now: number) => {
  const diff = new Date(until).getTime() - now;
  if (diff <= 0) return "تمام شد";

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (days > 0) {
    return `${toPersianNum(days)} روز و ${toPersianNum(hours)} ساعت`;
  }
  return `${toPersianNum(hours)} ساعت و ${toPersianNum(minutes)} دقیقه`;
};

/** Countdown for special-sale expiry (matches avalkeshavarz-4 TimeRemaining). */
export const SpecialSaleTimeRemaining = ({
  until,
  className = "",
}: SpecialSaleTimeRemainingProps) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!until) return;

    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 60_000);

    return () => window.clearInterval(interval);
  }, [until]);

  if (!until) return null;

  const label = formatRemainingLabel(until, now);

  return (
    <span className={`text-[9px] ${className}`} dir="rtl">
      {label}
    </span>
  );
};
