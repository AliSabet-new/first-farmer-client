"use client";

import { useState } from "react";
import {
  BadgeCheck,
  Check,
  ChevronLeft,
  Info,
  Loader2,
  Sparkles,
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
  onOpenFeatured: () => void;
};

const LEVEL_ICONS = {
  1: Sparkles,
  2: BadgeCheck,
  3: BadgeCheck,
} as const;

const LEVEL_ICON_CLASS = {
  1: "text-muted-foreground",
  2: "text-emerald-600",
  3: "text-amber-500",
} as const;

/** Current level + one upgrade CTA + guide sheet. */
export const SupplierTrustHub = ({
  businessId,
  trustLevel: trustLevelProp,
  onOpenSpecialty,
  onOpenFeatured: _onOpenFeatured,
}: SupplierTrustHubProps) => {
  const { data, isLoading } = useSupplierTrustSummary(businessId);
  const [guideOpen, setGuideOpen] = useState(false);
  const level = data?.trustLevel ?? trustLevelProp ?? TRUST_LEVEL.BASE;
  const next = data?.nextStep;
  const nextLevel = Math.min(level + 1, 3);
  const LevelIcon = LEVEL_ICONS[level as keyof typeof LEVEL_ICONS] ?? Sparkles;
  const levelIconClass =
    LEVEL_ICON_CLASS[level as keyof typeof LEVEL_ICON_CLASS] ?? "text-muted-foreground";

  const onCta = () => {
    if (!next || next.action !== "SUBMIT") return;
    if (next.kind === "SPECIALTY") onOpenSpecialty();
    // Featured / gold is admin-only for now — never open supplier self-serve sheet.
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
          <LevelIcon className={cn("size-5 shrink-0", levelIconClass)} aria-label={TRUST_LEVEL_LABELS[level]} />
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-foreground">{TRUST_LEVEL_LABELS[level]}</p>
            {data?.trustScore != null && level >= TRUST_LEVEL.FEATURED ? (
              <p className="text-[11px] text-muted-foreground">
                امتیاز: {data.trustScore.toLocaleString("fa-IR")}
              </p>
            ) : null}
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
      ) : next?.action === "WAIT" && next.kind !== "FEATURED" ? (
        <p className="mt-2 text-[12px] leading-6 text-amber-800">
          {next.label}. نتیجه از طریق اعلان اعلام می‌شود.
        </p>
      ) : next?.action === "SUBMIT" && next.kind === "SPECIALTY" ? (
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
      ) : next?.action === "DONE" && next.label ? (
        <p className="mt-2 text-[12px] leading-6 text-muted-foreground">{next.label}</p>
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
            <SheetTitle className="text-base">راهنمای سطوح اعتبار</SheetTitle>
          </SheetHeader>
          <div className="min-h-0 divide-y divide-border/60 overflow-y-auto px-5">
            {([1, 2, 3] as const).map((itemLevel) => {
              const Icon = LEVEL_ICONS[itemLevel];
              const current = level === itemLevel;
              const unlocked = level >= itemLevel;
              return (
                <div key={itemLevel} className="py-3.5">
                  <div className="flex items-center gap-2">
                    <Icon
                      className={cn(
                        "size-4",
                        unlocked ? LEVEL_ICON_CLASS[itemLevel] : "text-muted-foreground/40",
                      )}
                    />
                    <p className={cn("text-[13px] font-bold", current && "text-primary")}>
                      {TRUST_LEVEL_LABELS[itemLevel]}
                    </p>
                    {unlocked ? <Check className="size-3.5 text-emerald-600" /> : null}
                  </div>
                  <ul className="mt-2 space-y-1 pr-6">
                    {TRUST_LEVEL_BENEFITS[itemLevel].map((benefit) => (
                      <li key={benefit} className="text-[11px] leading-5 text-muted-foreground">
                        • {benefit}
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
