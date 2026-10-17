import type { ReactNode } from "react";
import Image from "next/image";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";
import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";
import { cn } from "@/lib/utils";
import Link from "next/link";

const HubIcon = ({
  iconKey,
  alt,
  className,
}: {
  iconKey?: LandingShortcutIconKey;
  alt: string;
  className?: string;
}) => (
  <span className={cn("relative block shrink-0 overflow-hidden rounded-xl", className)}>
    {iconKey && <ShortcutIcon
      iconKey={iconKey}
      alt={alt}
      unoptimized={iconKey === "videos"}
    />}
  </span>
);

const StrokeIcon = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden
  >
    {children}
  </svg>
);

const ForwardMark = ({ tone }: { tone: "emerald" | "sky" }) => (
  <span
    className={cn(
      "mr-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition",
      tone === "emerald" &&
        "group-hover:bg-emerald-100 group-hover:text-emerald-700",
      tone === "sky" && "group-hover:bg-sky-100 group-hover:text-sky-700",
    )}
  >
    <StrokeIcon className="size-3.5">
      <path d="M15 19l-7-7 7-7" strokeWidth={2.5} />
    </StrokeIcon>
  </span>
);

const ActionRow = ({
  href,
  title,
  description,
  iconKey,
  surface,
  tone,
}: {
  href: string;
  title: string;
  description: string;
  iconKey: LandingShortcutIconKey;
  surface: string;
  tone: "emerald" | "sky";
}) => (
  <a
    href={href}
    className={cn(
      "group flex items-center justify-between rounded-xl border p-3 transition active:scale-[0.985]",
      surface,
    )}
  >
    <span className="flex min-w-0 items-center gap-3">
      <HubIcon iconKey={iconKey} alt="" className="size-10" />
      <span className="min-w-0">
        <span
          className={cn(
            "block text-xs font-bold text-slate-900 transition",
            tone === "emerald" && "group-hover:text-emerald-800",
            tone === "sky" && "group-hover:text-sky-800",
          )}
        >
          {title}
        </span>
        <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
          {description}
        </span>
      </span>
    </span>
    <ForwardMark tone={tone} />
  </a>
);

const MiniTile = ({
  href,
  title,
  hint,
  iconKey,
}: {
  href: string;
  title: string;
  hint: string;
  iconKey: LandingShortcutIconKey;
}) => (
  <a
    href={href}
    className="group flex flex-col items-center rounded-xl border border-amber-200/70 bg-[#fffdfb] p-2.5 text-center shadow-sm transition active:scale-95 hover:border-amber-500"
  >
    {iconKey && <HubIcon
      iconKey={iconKey}
      alt=""
      className="mb-1.5 size-9 transition group-hover:scale-105"
    />}
    <span className="text-[11px] font-bold leading-4 text-slate-800 group-hover:text-amber-700">
      {title}
    </span>
    <span className="mt-0.5 text-[9px] leading-3 text-slate-400">{hint}</span>
  </a>
);

export const CreateHubPage = () => {
  return (
    <>
      <div dir="rtl" className="mx-auto min-h-dvh w-full max-w-md bg-[#f8fafc] text-right text-slate-800">
        <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/80 px-5 pt-3 pb-3 backdrop-blur-md">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center overflow-hidden rounded-lg bg-primary shadow-sm">
              <Image
                src="/icons/active-logo.webp"
                alt=""
                width={32}
                height={32}
                priority
                className="size-8 object-cover"
              />
            </span>
            <span className="text-xs font-bold text-emerald-800">
              اول کشاورز
            </span>
          </Link>
          <div className="mt-2.5">
            <h1 className="flex items-center gap-1.5 text-xl font-extrabold tracking-tight text-slate-900">
              <span className="inline-block h-5 w-1.5 rounded-full bg-primary" />
              مرکز جامع خدمات کشاورزی
            </h1>
            <p className="mt-1 mr-3 text-[12px] leading-5 text-slate-500">
              برای شروع، یکی از درگاه‌های تخصصی زیر را انتخاب نمایید:
            </p>
          </div>
        </header>

        <main className="space-y-4 px-4 py-3.5 pb-8">
          <section className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-white p-3.5 shadow-sm">
            <div className="pointer-events-none absolute -top-12 -left-12 size-28 rounded-full bg-emerald-100 opacity-60 blur-2xl" />
            <div className="mb-3 w-full border-b border-slate-100 pb-2.5 text-right">
              <span className="block w-full text-right">
                <span className="flex w-full items-center justify-start gap-2">
                  <span className="text-sm font-bold text-slate-800">
                    بازار و معاملات کشاورزی
                  </span>
                  <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                    بخش اصلی
                  </span>
                </span>
                <span className="mt-0.5 block w-full text-right text-[11px] font-light text-slate-500">
                  خرید، فروش و کشف محصولات زراعی و باغی
                </span>
              </span>
            </div>
            <div className="space-y-2.5">
              <ActionRow
                href="/products/new"
                title="ثبت محصول جدید"
                description="معرفی و فروش بار و دسترنج باغی/زراعی در بازار سراسری"
                iconKey="product"
                surface="border-emerald-100/80 bg-[#fbfdfc] hover:border-emerald-500 hover:bg-emerald-50/50"
                tone="emerald"
              />
              <ActionRow
                href="/ads/new"
                title="ثبت آگهی نیازمندی"
                description="درج آگهی فروش ادوات، زمین، اجاره ماشین‌آلات بدون کارمزد"
                iconKey="ads"
                surface="border-emerald-100/80 bg-[#fbfdfc] hover:border-emerald-500 hover:bg-emerald-50/50"
                tone="emerald"
              />
            </div>
          </section>

          <section className="relative overflow-hidden rounded-2xl border border-amber-100 bg-white p-3.5 shadow-sm">
            <div className="pointer-events-none absolute -top-12 -left-12 size-28 rounded-full bg-amber-100 opacity-50 blur-2xl" />
            <div className="mb-3 w-full border-b border-slate-100 pb-2.5 text-right">
              <span className="block w-full text-right">
                <span className="flex w-full items-center justify-start gap-2">
                  <span className="text-sm font-bold text-slate-800">
                    تأمین و خدمات کشاورزی
                  </span>
                  <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                    تخصصی میدانی
                  </span>
                </span>
                <span className="mt-0.5 block w-full text-right text-[11px] font-light text-slate-500">
                  اتصال مستقیم به تأمین‌کنندگان معتبر و مجریان خدمات مکانیزه
                </span>
              </span>
            </div>

            <div className="mb-3.5">
              <div className="mb-2 flex w-full items-center justify-between px-1 text-right">
                <span className="flex items-center justify-start gap-1.5 text-right text-xs font-bold text-amber-950">
                  <span className="h-3 w-1.5 rounded-full bg-amber-600" />
                  بخش اول: تأمین کالا و نهاده‌ها
                </span>
                <span className="text-[10px] text-slate-400">ثبت درخواست</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <MiniTile
                  href="/product-suppliers/request"
                  title="درخواست تامین محصول"
                  hint="خرید بار عمده"
                  iconKey="productSuppliers"
                />
                <MiniTile
                  href="/inputs-suppliers/request"
                  title="درخواست تامین نهاده"
                  hint="کود، سم، بذر"
                  iconKey="inputsSuppliers"
                />
                <MiniTile
                  href="/equipment-suppliers/request"
                  title="درخواست تامین ادوات"
                  hint="لوله، پمپ، ابزار"
                  iconKey="equipmentSuppliers"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex w-full items-center justify-between px-1 text-right">
                <span className="flex items-center justify-start gap-1.5 text-right text-xs font-bold text-amber-950">
                  <span className="h-3 w-1.5 rounded-full bg-amber-600" />
                  بخش دوم: خدمات مکانیزه و مهندسی
                </span>
                <span className="text-[10px] text-slate-400">ثبت درخواست</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <MiniTile
                  href="/services/drone/request"
                  title="درخواست پهپاد"
                  hint="محلول‌پاشی هوایی"
                  iconKey="equipmentDrone"
                />
                <MiniTile
                  href="/services/combine/request"
                  title="درخواست کمباین"
                  hint="برداشت مکانیزه"
                  iconKey="equipmentCombine"
                />
                <MiniTile
                  href="/services/lab/request"
                  title="درخواست آزمایشگاه"
                  hint="آنالیز آب و برگ"
                  iconKey="equipmentLab"
                />
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden rounded-2xl border border-sky-100 bg-white p-3.5 shadow-sm">
            <div className="pointer-events-none absolute -top-12 -left-12 size-28 rounded-full bg-sky-100 opacity-50 blur-2xl" />
            <div className="mb-3 w-full border-b border-slate-100 pb-2.5 text-right">
              <span className="block w-full text-right">
                <span className="flex w-full items-center justify-start gap-2">
                  <span className="text-sm font-bold text-slate-800">
                    رسانه و دانش کشاورزی
                  </span>
                  <span className="rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-700">
                    آموزش و تجربه
                  </span>
                </span>
                <span className="mt-0.5 block w-full text-right text-[11px] font-light text-slate-500">
                  مشارکت در ارتقای دانش، مقالات تجربی و مستندات
                </span>
              </span>
            </div>
            <div className="space-y-2.5">
              <ActionRow
                href="/videos/new"
                title="ارسال ویدئو و گزارش باغ"
                description="اشتراک ویدیوهای تجربه کاشت، برداشت و عملکرد تجهیزات"
                iconKey="videos"
                surface="border-sky-100 bg-[#fbfdff] hover:border-sky-500 hover:bg-sky-50/50"
                tone="sky"
              />
            </div>
          </section>

          <aside className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-linear-to-l from-slate-100 to-slate-50 p-3">
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm">
                <StrokeIcon className="size-4">
                  <path d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                </StrokeIcon>
              </span>
              <span className="text-xs leading-5 font-semibold text-slate-700">
                نیاز به راهنمایی در ثبت اطلاعات دارید؟
              </span>
            </span>
            <a
              href="/contact"
              className="shrink-0 text-xs font-bold text-emerald-700"
            >
              تماس با پشتیبانی
            </a>
          </aside>
        </main>
      </div>
      <MobileTabBarWithSuspense />
    </>
  );
};
