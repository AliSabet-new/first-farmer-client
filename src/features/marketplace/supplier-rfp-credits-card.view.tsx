"use client";

import { useState } from "react";
import { Loader2, Ticket } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  usePurchaseRfpPack,
  useRfpCredits,
} from "@/features/marketplace/api/use-marketplace.api";
import { useWallet } from "@/features/profile/wallet/api/use-wallet.api";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";
import { usePaymentGatewayTarget } from "@/features/payments/use-payment-gateway-target";

type PackId = "PACK_20" | "PACK_50" | "PACK_100";

type SupplierRfpCreditsCardProps = {
  returnPath?: string;
};

export const SupplierRfpCreditsCard = ({ returnPath }: SupplierRfpCreditsCardProps) => {
  const { data, isLoading, isError } = useRfpCredits(true);
  const purchase = usePurchaseRfpPack();
  const { data: wallet } = useWallet();
  const { ready: paymentTargetReady, unavailableLabel } =
    usePaymentGatewayTarget();
  const [selected, setSelected] = useState<PackId>("PACK_20");

  if (isLoading) {
    return <Skeleton className="h-36 w-full rounded-2xl" />;
  }

  if (isError || !data) return null;

  // Packs only matter when OPEN-view quota is enforced (flag off in this phase).
  if (!data.enforceQuota) return null;

  const packs: Array<{ id: PackId; label: string; credits: number; fee: number }> = [
    {
      id: "PACK_20",
      label: "بسته ۲۰",
      credits: data.packs.PACK_20?.credits ?? 20,
      fee: data.packs.PACK_20?.feeToman ?? 0,
    },
    {
      id: "PACK_50",
      label: "بسته ۵۰",
      credits: data.packs.PACK_50?.credits ?? 50,
      fee: data.packs.PACK_50?.feeToman ?? 0,
    },
    {
      id: "PACK_100",
      label: "بسته ۱۰۰",
      credits: data.packs.PACK_100?.credits ?? 100,
      fee: data.packs.PACK_100?.feeToman ?? 0,
    },
  ];

  const active = packs.find((pack) => pack.id === selected) ?? packs[0];
  const balance = wallet?.balance ?? 0;
  const shortfall = Math.max(0, (active?.fee ?? 0) - balance);
  const gatewayUnavailable = Boolean(unavailableLabel && shortfall > 0);

  return (
    <section className="rounded-2xl bg-white/80 p-4 ring-1 ring-black/[0.04]">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-800">
          <Ticket className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[13px] font-bold text-foreground">سهمیه مشاهده درخواست</h3>
          <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
            باقی‌مانده رایگان: {data.freeRemaining.toLocaleString("fa-IR")} از{" "}
            {data.freeLimit.toLocaleString("fa-IR")} — خریداری‌شده:{" "}
            {data.purchasedRemaining.toLocaleString("fa-IR")}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {packs.map((pack) => (
          <button
            key={pack.id}
            type="button"
            onClick={() => setSelected(pack.id)}
            className={cn(
              "rounded-xl border px-2 py-3 text-center transition",
              selected === pack.id
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-background text-muted-foreground",
            )}
          >
            <p className="text-sm font-bold">{pack.label}</p>
            <p className="mt-1 text-[11px] font-semibold">{formatCurrency(pack.fee)}</p>
          </button>
        ))}
      </div>

      <Button
        type="button"
        className="mt-3 h-11 w-full rounded-2xl text-[13px] font-bold"
        disabled={
          !paymentTargetReady ||
          gatewayUnavailable ||
          purchase.isPending ||
          !active ||
          active.fee <= 0
        }
        onClick={() => purchase.mutate({ pack: selected, returnPath })}
      >
        {purchase.isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            در حال پرداخت...
          </>
        ) : shortfall > 0 ? (
          unavailableLabel ?? `پرداخت ${formatCurrency(shortfall)} از درگاه`
        ) : (
          `پرداخت ${formatCurrency(active?.fee ?? 0)} از کیف پول`
        )}
      </Button>
    </section>
  );
};
