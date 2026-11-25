"use client";

import { ChevronLeft } from "lucide-react";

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
    <div className="space-y-2">
      {GREENHOUSE_NEED_CTAS.map((item) => (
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
          className="group flex w-full items-center gap-3 rounded-2xl border border-[#e2ebe4] bg-white px-4 py-4 text-right shadow-[0_1px_2px_rgba(15,40,20,0.04)] transition hover:border-[#b7d4c2] hover:bg-[#f3f9f5] hover:shadow-[0_4px_14px_rgba(0,106,55,0.08)] active:scale-[0.985]"
          dir="rtl"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold leading-6 tracking-tight text-[#152219]">
              {item.title}
            </span>
            <span className="mt-1 block text-[12px] leading-5 text-[#6e7a6f]">
              {item.subtitle}
            </span>
          </span>

          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#eef5f0] text-[#7a8a7e] transition group-hover:bg-[#dceee2] group-hover:text-[#006a37]">
            <ChevronLeft className="size-4 transition group-hover:-translate-x-0.5" aria-hidden />
          </span>
        </button>
      ))}
    </div>
  </BottomActionSheet>
);
