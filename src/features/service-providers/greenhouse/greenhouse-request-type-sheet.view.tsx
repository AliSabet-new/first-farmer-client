"use client";

import { ChevronLeft } from "lucide-react";

import { BottomActionSheet } from "@/components/bottom-action-sheet";
import {
  GREENHOUSE_NEED_CTAS,
  type GreenhouseDomainIntent,
  type GreenhouseSupplyMode,
} from "@/features/service-providers/greenhouse/greenhouse-ux";
import { cn } from "@/lib/utils";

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
  >
    <div className="overflow-hidden rounded-[22px] border border-[#e5eae6] bg-white shadow-[0_1px_0_rgba(15,40,20,0.03)]">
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
            className={cn(
              "group flex w-full items-center gap-3 px-4 py-3.5 text-right transition hover:bg-[#f3f8f4] active:bg-[#eaf3ec]",
              !isLast && "border-b border-[#eef2ef]",
            )}
            dir="rtl"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-bold leading-6 tracking-tight text-[#152219]">
                {item.title}
              </span>
              <span className="mt-0.5 block text-[12px] leading-5 text-[#6e7a6f]">
                {item.subtitle}
              </span>
            </span>

            <ChevronLeft
              className="size-4 shrink-0 text-[#c5cbc5] transition group-hover:-translate-x-0.5 group-hover:text-[#006a37]"
              aria-hidden
            />
          </button>
        );
      })}
    </div>
  </BottomActionSheet>
);
