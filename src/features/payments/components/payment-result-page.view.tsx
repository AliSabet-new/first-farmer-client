"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, CircleAlert, Loader2, Wallet } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";

const safeNext = (raw: string | null) => {
  if (!raw) return "/profile/wallet";
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\") || raw.includes("://")) {
    return "/profile/wallet";
  }
  return raw;
};

const STATUS_COPY: Record<
  string,
  { title: string; description: string; icon: typeof CheckCircle2; tone: string }
> = {
  success: {
    title: "پرداخت موفق",
    description: "کیف پول شارژ شد و خرید شما انجام شد.",
    icon: CheckCircle2,
    tone: "text-emerald-600",
  },
  credited: {
    title: "پرداخت ثبت شد",
    description: "مبلغ به کیف پول واریز شد. اگر ارتقاء اعمال نشد، از موجودی کیف پول دوباره اقدام کنید.",
    icon: Wallet,
    tone: "text-amber-600",
  },
  failed: {
    title: "پرداخت ناموفق",
    description: "تراکنش در درگاه بانکی تأیید نشد. مبلغی از کیف پول کسر نشده است.",
    icon: CircleAlert,
    tone: "text-destructive",
  },
  error: {
    title: "خطا در تأیید پرداخت",
    description: "اگر مبلغ از حساب‌تان کم شده، چند دقیقه دیگر وضعیت را در کیف پول بررسی کنید.",
    icon: CircleAlert,
    tone: "text-destructive",
  },
};

const PaymentResultContent = () => {
  const router = useRouter();
  const params = useSearchParams();
  const status = params.get("status") || "error";
  const message = params.get("message");
  const next = safeNext(params.get("next"));
  const copy = STATUS_COPY[status] ?? STATUS_COPY.error;
  const Icon = copy.icon;

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
      <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
        <div className="w-full rounded-3xl border border-border bg-card p-6 text-center shadow-sm">
          <span className={`mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-muted ${copy.tone}`}>
            <Icon className="size-7" />
          </span>
          <h1 className="text-lg font-bold text-foreground">{copy.title}</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">{message || copy.description}</p>

          <div className="mt-6 flex flex-col gap-2">
            <Button type="button" className="h-11 rounded-2xl" onClick={() => router.push(next)}>
              ادامه
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-2xl"
              onClick={() => router.push("/profile/wallet")}
            >
              مشاهده کیف پول
            </Button>
          </div>
        </div>
      </main>
      <MobileTabBarWithSuspense />
    </div>
  );
};

export const PaymentResultPageView = () => (
  <Suspense
    fallback={
      <div className="flex min-h-dvh items-center justify-center" dir="rtl">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    }
  >
    <PaymentResultContent />
  </Suspense>
);
