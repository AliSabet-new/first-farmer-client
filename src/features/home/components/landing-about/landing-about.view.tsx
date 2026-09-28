"use client";

import { LandingSectionHeader } from "@/features/home/components/landing-section-header.view";
import { useShowDesktopTrustSeals } from "@/hooks/use-show-desktop-trust-seals";

/** Desktop browser only — same placement rules as the trust seals. */
export const LandingAbout = () => {
  const show = useShowDesktopTrustSeals();

  if (!show) return null;

  return (
    <section
      aria-label="درباره اول کشاورز"
      className="mx-auto hidden w-full max-w-md py-3 lg:block"
      dir="rtl"
    >
      <LandingSectionHeader title="درباره اول کشاورز" />

      <div className="mt-3 space-y-2.5 px-3 text-[12px] leading-6 text-muted-foreground">
        {/* <p className="font-bold   text-lg text-primary">
          اول کشاورز؛ بازار آنلاین و تخصصی کشاورزی
        </p> */}
        <p className=" font-semibold text-muted-foreground">
          اول کشاورز پلتفرمی برای خرید و فروش محصولات کشاورزی، ثبت و مشاهده
          آگهی‌ها، دسترسی به تأمین‌کنندگان محصولات و نهاده‌ها، دریافت خدمات
          کشاورزی و بررسی قیمت روز بازار است. کشاورزان، باغداران، تولیدکنندگان و
          خریداران می‌توانند با استفاده از ابزارهای دیجیتال و اطلاعات بازار،
          راحت‌تر به محصولات، تأمین‌کنندگان و خدمات موردنیاز خود دسترسی پیدا کرده
          و ارتباط مستقیم‌تری با بازار داشته باشند.
        </p>
      
      </div>
    </section>
  );
};
