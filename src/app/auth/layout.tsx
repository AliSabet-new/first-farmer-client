"use client";

import { useRouter } from "next/navigation";
import { ChevronRight, Leaf, ShieldCheck, Truck } from "lucide-react";

import { AppLogo } from "@/components/app-logo";
import { Button } from "@/components/ui/button";

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();

  return (
    <div className="grid min-h-dvh min-w-0 grid-cols-1 overflow-x-hidden md:min-h-screen md:grid-cols-2">
      <div className="relative flex min-h-dvh min-w-0 flex-col overflow-x-hidden md:min-h-0">
        <header className="grid min-w-0 grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5 md:px-8 md:py-5">
          <div className="flex justify-start">
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-muted-foreground hover:text-foreground"
              onClick={() => router.push("/")}
            >
              <ChevronRight className="size-4 rtl:rotate-0" />
              بازگشت
            </Button>
          </div>
          <div className="flex justify-center">
            <AppLogo />
          </div>
          <div />
        </header>

        <div className="pointer-events-none absolute top-24 right-0 h-48 w-48 rounded-full bg-primary/5 blur-3xl md:-mr-16 md:h-72 md:w-72" />
        <div className="pointer-events-none absolute bottom-16 left-0 h-40 w-40 rounded-full bg-secondary/10 blur-3xl md:-ml-16 md:h-56 md:w-56" />

        <main className="relative z-10 flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center overflow-x-hidden overflow-y-auto px-4 py-6 sm:px-6 sm:py-10 md:px-8">
          <div className="flex w-full min-w-0 max-w-full justify-center">{children}</div>
        </main>

        <footer className="shrink-0 min-w-0 overflow-x-hidden px-4 py-3 text-center text-xs text-muted-foreground sm:px-6 md:px-8">
          © ۱۴۰۴ اول‌کشاورز — تمامی حقوق محفوظ است
        </footer>
      </div>

      <aside className="relative hidden min-h-0 overflow-hidden bg-linear-to-br from-primary via-primary to-primary/80 md:flex md:flex-col md:items-center md:justify-center md:p-6 lg:p-10">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.06)_1px,transparent_1px)] bg-size-[24px_24px]" />

        <div className="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-white/5 blur-2xl md:h-80 md:w-80" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-secondary/10 blur-3xl md:-bottom-32 md:-right-32 md:h-96 md:w-96" />
        <div className="absolute top-1/4 right-6 h-16 w-16 rounded-full border border-white/10 md:right-10 md:h-20 md:w-20" />
        <div className="absolute bottom-1/3 left-8 h-10 w-10 rounded-full bg-white/5 md:left-14 md:h-12 md:w-12" />

        <div className="relative z-10 flex max-w-sm flex-col items-center px-4 py-8 text-center md:px-6 md:py-10 lg:max-w-md">
          <h2 className="text-2xl leading-relaxed font-bold text-white md:text-3xl">
            به اول‌کشاورز
            <br />
            خوش آمدید
          </h2>
          <p className="mt-3 text-sm leading-7 text-white/70 md:mt-4">
            دسترسی به آگهی‌ها، محصولات و خدمات کشاورزی
            <br />
            با ورود سریع از طریق شماره موبایل
          </p>

          <div className="mt-8 grid w-full grid-cols-3 gap-2 sm:gap-3 md:mt-12 md:gap-4">
            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.07] px-2 py-3 backdrop-blur-sm sm:gap-2 sm:px-3 sm:py-4">
              <ShieldCheck className="size-5 text-secondary sm:size-6" />
              <span className="text-[10px] font-medium text-white/80 sm:text-[11px]">ورود امن</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.07] px-2 py-3 backdrop-blur-sm sm:gap-2 sm:px-3 sm:py-4">
              <Truck className="size-5 text-secondary sm:size-6" />
              <span className="text-[10px] font-medium text-white/80 sm:text-[11px]">دسترسی سریع</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.07] px-2 py-3 backdrop-blur-sm sm:gap-2 sm:px-3 sm:py-4">
              <Leaf className="size-5 text-secondary sm:size-6" />
              <span className="text-[10px] font-medium text-white/80 sm:text-[11px]">محصول تازه</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default AuthLayout;
