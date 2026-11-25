"use client";

import { BottomActionSheet } from "@/components/bottom-action-sheet";
import {
  GREENHOUSE_NEED_CTAS,
  type GreenhouseDomainIntent,
  type GreenhouseSupplyMode,
} from "@/features/service-providers/greenhouse/greenhouse-ux";

type GreenhouseRequestTypeSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (next: {
    intent: GreenhouseDomainIntent;
    supplyMode: GreenhouseSupplyMode | "";
  }) => void;
};

export const GreenhouseRequestTypeSheet = ({
  open,
  onOpenChange,
  onPick,
}: GreenhouseRequestTypeSheetProps) => (
  <BottomActionSheet
    open={open}
    onOpenChange={onOpenChange}
    title="چه چیزی نیاز دارید؟"
    description="نوع درخواست خود را انتخاب کنید"
    className="bg-[#f7faf7]"
  >
    <div className="overflow-hidden rounded-[22px] border border-[#e2ebe4] bg-white">
      {GREENHOUSE_NEED_CTAS.map((item, index) => {
        const isLast = index === GREENHOUSE_NEED_CTAS.length - 1;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (!item.intent) return;
              onOpenChange(false);
              onPick({
                intent: item.intent,
                supplyMode: item.supplyMode,
              });
            }}
            className={
              isLast
                ? "group flex w-full flex-col items-stretch gap-1 px-4 py-4 text-right transition hover:bg-[#f3f9f5] active:bg-[#eaf4ee]"
                : "group flex w-full flex-col items-stretch gap-1 border-b border-[#eef2ef] px-4 py-4 text-right transition hover:bg-[#f3f9f5] active:bg-[#eaf4ee]"
            }
            dir="rtl"
          >
            <span className="text-[15px] font-bold leading-6 tracking-tight text-[#152219] transition group-hover:text-[#006a37]">
              {item.title}
            </span>
            <span className="text-[12px] leading-5 text-[#6e7a6f]">
              {item.subtitle}
            </span>
          </button>
        );
      })}
    </div>
  </BottomActionSheet>
);
