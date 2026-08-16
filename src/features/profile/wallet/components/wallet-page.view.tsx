"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Lock,
  Plus,
  Wallet as WalletIcon,
} from "lucide-react";
import { toast } from "sonner";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";

import { useWallet, useWalletTransactions, useTopUpWallet } from "@/features/profile/wallet/api/use-wallet.api";
import type {
  WalletTransaction,
  WalletTransactionStatus,
  WalletTransactionType,
} from "@/features/profile/wallet/api/wallet.types";

const CREDIT_TYPES: WalletTransactionType[] = ["DEPOSIT", "REFUND"];

const TYPE_LABELS: Record<WalletTransactionType, string> = {
  DEPOSIT: "شارژ کیف پول",
  WITHDRAW: "برداشت",
  PURCHASE: "خرید",
  REFUND: "بازگشت وجه",
  ADJUSTMENT: "تعدیل حساب",
};

const STATUS_META: Record<WalletTransactionStatus, { label: string; className: string }> = {
  COMPLETED: { label: "موفق", className: "text-emerald-600" },
  PENDING: { label: "در انتظار", className: "text-amber-600" },
  FAILED: { label: "ناموفق", className: "text-destructive" },
  CANCELLED: { label: "لغو شده", className: "text-muted-foreground" },
};

const QUICK_AMOUNTS = [100_000, 200_000, 500_000, 1_000_000];

const formatDateTime = (iso: string) => {
  const date = new Date(iso);
  const day = date.toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" });
  const time = date.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
  return `${day} • ${time}`;
};

export const WalletPageView = () => {
  const router = useRouter();
  const { data: wallet, isLoading: isWalletLoading } = useWallet();
  const { items, isInitialLoading, isEmpty, canLoadMore, fetchNextPage, isFetchingNextPage } =
    useWalletTransactions();
  const [topUpOpen, setTopUpOpen] = useState(false);

  const balance = wallet?.balance ?? 0;

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => router.push("/profile")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-center text-sm font-semibold text-foreground">
            کیف پول
          </h1>
          <span className="size-9 shrink-0" aria-hidden />
        </div>
      </header>

      <main className="space-y-4 px-4 py-4">
        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary/80 p-5 text-primary-foreground shadow-sm">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-medium text-primary-foreground/85">
              <WalletIcon className="size-4" />
              موجودی کیف پول
            </span>
            {wallet?.isLocked ? (
              <span className="flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px]">
                <Lock className="size-3" />
                قفل شده
              </span>
            ) : null}
          </div>

          <div className="mt-4">
            {isWalletLoading ? (
              <Skeleton className="h-9 w-40 bg-white/20" />
            ) : (
              <p className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold tracking-tight">
                  {formatCurrency(balance)}
                </span>
                <span className="text-sm text-primary-foreground/85">تومان</span>
              </p>
            )}
          </div>

          <Button
            type="button"
            variant="secondary"
            className="mt-5 w-full gap-1.5 rounded-2xl bg-white text-primary hover:bg-white/90"
            onClick={() => setTopUpOpen(true)}
            disabled={wallet?.isLocked}
          >
            <Plus className="size-4" />
            افزایش موجودی
          </Button>
        </section>

        <section>
          <h2 className="mb-2 px-1 text-xs font-medium text-muted-foreground">تراکنش‌ها</h2>

          {isInitialLoading ? <TransactionsSkeleton /> : null}

          {isEmpty ? (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <WalletIcon className="size-7" strokeWidth={1.5} />
              </span>
              <h3 className="text-base font-bold text-foreground">تراکنشی ندارید</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-muted-foreground">
                پس از شارژ کیف پول یا خرید، تراکنش‌ها اینجا نمایش داده می‌شوند.
              </p>
            </div>
          ) : null}

          {!isInitialLoading && !isEmpty ? (
            <div className="space-y-2">
              <div className="overflow-hidden rounded-2xl border border-border bg-card">
                {items.map((item, index) => (
                  <TransactionRow key={item.id} transaction={item} last={index === items.length - 1} />
                ))}
              </div>

              {canLoadMore ? (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full rounded-2xl"
                  disabled={isFetchingNextPage}
                  onClick={() => void fetchNextPage()}
                >
                  {isFetchingNextPage ? "در حال بارگذاری..." : "نمایش بیشتر"}
                </Button>
              ) : null}
            </div>
          ) : null}
        </section>
      </main>

      <TopUpDialog open={topUpOpen} onOpenChange={setTopUpOpen} />

      <MobileTabBarWithSuspense />
    </div>
  );
};

const TransactionRow = ({
  transaction,
  last,
}: {
  transaction: WalletTransaction;
  last: boolean;
}) => {
  const isCredit = CREDIT_TYPES.includes(transaction.type);
  const amount = Number(transaction.amount);
  const status = STATUS_META[transaction.status];

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-3.5 py-3",
        !last && "border-b border-border/60",
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full",
          isCredit ? "bg-emerald-500/10 text-emerald-600" : "bg-destructive/10 text-destructive",
        )}
      >
        {isCredit ? <ArrowDownLeft className="size-5" /> : <ArrowUpRight className="size-5" />}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">
          {transaction.description?.trim() || TYPE_LABELS[transaction.type]}
        </p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{formatDateTime(transaction.createdAt)}</p>
      </div>

      <div className="shrink-0 text-left">
        <p
          className={cn(
            "text-sm font-bold",
            isCredit ? "text-emerald-600" : "text-foreground",
          )}
          dir="ltr"
        >
          {isCredit ? "+" : "−"}
          {formatCurrency(amount)}
        </p>
        <p className={cn("mt-0.5 text-[10px]", status.className)}>{status.label}</p>
      </div>
    </div>
  );
};

const TopUpDialog = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const [amount, setAmount] = useState<number | "">("");
  const topUp = useTopUpWallet();

  const handleClose = (next: boolean) => {
    if (!next && !topUp.isPending) setAmount("");
    onOpenChange(next);
  };

  const handleConfirm = () => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value < 1000) {
      toast.error("مبلغ باید حداقل ۱٬۰۰۰ تومان باشد");
      return;
    }
    topUp.mutate(Math.round(value), {
      onError: (error: Error) => {
        toast.error(error.message || "انتقال به درگاه پرداخت انجام نشد");
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-sm rounded-2xl" dir="rtl">
        <DialogHeader className="text-right">
          <DialogTitle className="text-base">افزایش موجودی</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {QUICK_AMOUNTS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setAmount(value)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-sm font-medium transition",
                  amount === value
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                {formatCurrency(value)} تومان
              </button>
            ))}
          </div>

          <div>
            <Input
              type="number"
              inputMode="numeric"
              min={1000}
              placeholder="مبلغ دلخواه (تومان)"
              value={amount}
              onChange={(event) => setAmount(event.target.value === "" ? "" : Number(event.target.value))}
              className="text-center"
              dir="ltr"
            />
            {amount !== "" && Number(amount) > 0 ? (
              <p className="mt-1.5 text-center text-xs text-muted-foreground">
                {formatCurrency(Number(amount))} تومان
              </p>
            ) : null}
          </div>

          <p className="rounded-xl bg-muted/60 px-3 py-2 text-center text-[11px] leading-5 text-muted-foreground">
            پس از پرداخت در درگاه بانکی، مبلغ به کیف پول شما واریز می‌شود.
          </p>
        </div>

        <DialogFooter className="flex-row justify-end gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-xl"
            onClick={() => handleClose(false)}
            disabled={topUp.isPending}
          >
            انصراف
          </Button>
          <Button
            type="button"
            size="sm"
            className="gap-1.5 rounded-xl"
            onClick={handleConfirm}
            disabled={topUp.isPending || amount === "" || Number(amount) < 1000}
          >
            {topUp.isPending ? "در حال انتقال..." : "پرداخت"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const TransactionsSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-border bg-card">
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className="flex items-center gap-3 border-b border-border/60 px-3.5 py-3 last:border-0">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
        <Skeleton className="h-4 w-16" />
      </div>
    ))}
  </div>
);
