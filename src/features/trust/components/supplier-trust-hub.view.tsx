"use client";

import { useState } from "react";
import {
  Award,
  BadgeCheck,
  Check,
  ChevronLeft,
  Info,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useSupplierTrustSummary } from "@/features/trust/api/use-supplier-trust.api";
import {
  TRUST_LEVEL,
  TRUST_LEVEL_BENEFITS,
  TRUST_LEVEL_LABELS,
  TRUST_LEVEL_SHORT,
} from "@/features/trust/trust.types";
import { cn } from "@/lib/utils";

type SupplierTrustHubProps = {
  businessId: number;
  trustLevel?: number | null;
  onOpenSpecialty: () => void;
  onOpenIdentity: () => void;
  onOpenFeatured: () => void;
};

const LEVEL_ICONS = {
  1: null,
  2: BadgeCheck,
  3: ShieldCheck,
  4: Award,
} as const;

/** Unboxed: current level + one upgrade CTA + guide sheet. */
export const SupplierTrustHub = ({
  businessId,
  trustLevel: trustLevelProp,
  onOpenSpecialty,
  onOpenIdentity,
  onOpenFeatured,
}: SupplierTrustHubProps) => {
  const { data, isLoading } = useSupplierTrustSummary(businessId);
  const [guideOpen, setGuideOpen] = useState(false);
  const level = data?.trustLevel ?? trustLevelProp ?? TRUST_LEVEL.BASE;
  const next = data?.nextStep;
  const nextLevel = Math.min(level + 1, 4);
  const LevelIcon = LEVEL_ICONS[level as keyof typeof LEVEL_ICONS] ?? null;

  const onCta = () => {
    if (!next || next.action !== "SUBMIT") return;
    if (next.kind === "SPECIALTY") onOpenSpecialty();
    if (next.kind === "IDENTITY") onOpenIdentity();
    if (next.kind === "FEATURED") onOpenFeatured();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-2">
        <Loader2 className="size-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {LevelIcon ? <LevelIcon className="size-4 shrink-0 text-muted-foreground" /> : null}
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold">{TRUST_LEVEL_LABELS[level]}</p>
            <p className="text-[11px] text-muted-foreground">سطح {TRUST_LEVEL_SHORT[level]}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-muted-foreground"
        >
          <Info className="size-3.5" />
          راهنما
        </button>
      </div>

      {level >= TRUST_LEVEL.FEATURED ? (
        <p className="mt-2 text-[12px] text-muted-foreground">بالاترین سطح اعتبار فعال است.</p>
      ) : next?.action === "WAIT" ? (
        <p className="mt-2 text-[12px] leading-6 text-amber-800">
          {next.label}. نتیجه از طریق اعلان اعلام می‌شود.
        </p>
      ) : next?.action === "SUBMIT" ? (
        <button
          type="button"
          onClick={onCta}
          className="mt-3 flex w-full items-center gap-2 py-1 text-right"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold text-primary">{next.label}</span>
            <span className="mt-0.5 block text-[11px] text-muted-foreground">
              ارتقا به «{TRUST_LEVEL_SHORT[nextLevel]}»
            </span>
          </span>
          <ChevronLeft className="size-4 shrink-0 text-primary" />
        </button>
      ) : null}

      {data?.specialtyRejectReason && level < TRUST_LEVEL.VERIFIED ? (
        <p className="mt-2 text-[11px] leading-5 text-orange-700">{data.specialtyRejectReason}</p>
      ) : null}

      <Sheet open={guideOpen} onOpenChange={setGuideOpen}>
        <SheetContent
          side="bottom"
          hideCloseButton
          overlayClassName="z-[300]"
          className="z-[310] mx-auto max-h-[88dvh] w-full max-w-md gap-0 overflow-hidden rounded-t-3xl border-0 px-0 pb-6 pt-2"
        >
          <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
          <SheetHeader className="px-5 pb-2 pt-3 text-right">
            <SheetTitle className="text-base">راهنمای سطوح</SheetTitle>
          </SheetHeader>
          <div className="min-h-0 divide-y divide-border/60 overflow-y-auto px-5">
            {([1, 2, 3, 4] as const).map((itemLevel) => {
              const Icon = LEVEL_ICONS[itemLevel];
              const current = level === itemLevel;
              const unlocked = level >= itemLevel;
              return (
                <div key={itemLevel} className="py-3.5">
                  <div className="flex items-center gap-2">
                    {Icon ? (
                      <Icon
                        className={cn(
                          "size-4",
                          unlocked ? "text-primary" : "text-muted-foreground/40",
                        )}
                      />
                    ) : null}
                    <p className="text-[13px] font-bold">{TRUST_LEVEL_LABELS[itemLevel]}</p>
                    {current ? (
                      <span className="text-[10px] font-bold text-primary">فعلی</span>
                    ) : unlocked ? (
                      <Check className="size-3.5 text-primary" />
                    ) : null}
                  </div>
                  <ul className="mt-1.5 space-y-1 pr-6">
                    {(TRUST_LEVEL_BENEFITS[itemLevel] ?? []).map((benefit) => (
                      <li key={benefit} className="text-[11px] leading-5 text-muted-foreground">
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};
