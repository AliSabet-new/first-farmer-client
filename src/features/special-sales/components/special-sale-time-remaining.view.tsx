"use client";

import { useEffect, useState } from "react";

type SpecialSaleTimeRemainingProps = {
  until: string | null | undefined;
  className?: string;
};

const toPersianNum = (num: number) =>
  String(num).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] ?? digit);

/** Countdown for special-sale expiry (matches avalkeshavarz-4 TimeRemaining). */
export const SpecialSaleTimeRemaining = ({
  until,
  className = "",
}: SpecialSaleTimeRemainingProps) => {
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!until) {
      setLabel("");
      return;
    }

    const update = () => {
      const diff = new Date(until).getTime() - Date.now();
      if (diff <= 0) {
        setLabel("تمام شد");
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      if (days > 0) {
        setLabel(`${toPersianNum(days)} روز ${toPersianNum(hours)} ساعت`);
        return;
      }
      setLabel(`${toPersianNum(hours)} ساعت ${toPersianNum(minutes)} دقیقه`);
    };

    update();
    const interval = window.setInterval(update, 60_000);
    return () => window.clearInterval(interval);
  }, [until]);

  if (!label) return null;

  return (
    <span className={`text-[9px] ${className}`} dir="rtl">
      {label}
    </span>
  );
};
