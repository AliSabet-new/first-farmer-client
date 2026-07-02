"use client";

import Link from "next/link";
import { Home, RotateCw } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

const Error = ({ error, reset }: ErrorProps) => {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      dir="rtl"
      className="not-found-field-bg relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6 py-20"
    >
      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-(--not-found-hero) via-background to-background" />
      <div className="pointer-events-none absolute -top-24 left-1/2 size-128 -translate-x-1/2 rounded-full bg-(--not-found-glow) blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-16 size-80 rounded-full bg-(--not-found-glow-secondary) blur-3xl" />

      <p
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-black leading-none text-primary/10 text-[clamp(8rem,28vw,18rem)]"
      >
        ۵۰۰
      </p>

      <section className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
        <p className="mb-3 text-lg font-semibold tracking-wide text-secondary">
          اول‌کشاورز
        </p>

        <h1 className="text-3xl font-black text-foreground sm:text-4xl">
          مشکلی پیش آمد
        </h1>

        <p className="text-(--not-found-text-soft) mt-4 max-w-md text-base leading-8 sm:text-lg">
          در بارگذاری این صفحه خطایی رخ داد. لطفاً دوباره تلاش کنید یا به
          صفحه اصلی بازگردید.
        </p>

        <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button
            type="button"
            size="lg"
            className="rounded-xl px-6"
            onClick={reset}
          >
            <RotateCw />
            تلاش مجدد
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="rounded-xl border-(--not-found-border) px-6"
          >
            <Link href="/">
              <Home />
              بازگشت به صفحه اصلی
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
};

export default Error;
