"use client";

import { ChevronLeft, Download, MonitorSmartphone } from "lucide-react";

import { Image } from "@/components/app-image";
import {
  ANDROID_APK_URL,
  DOWNLOAD_HERO_IMAGE,
} from "@/features/download/download.config";

type DownloadHeroProps = {
  onOpenGuide: () => void;
};

export const DownloadHero = ({ onOpenGuide }: DownloadHeroProps) => (
  <>
    <div className="w-full">
      <Image
        src={DOWNLOAD_HERO_IMAGE}
        alt="اپلیکیشن اول‌کشاورز"
        width={1200}
        height={800}
        aboveFold
        className="block h-auto w-full object-cover"
      />
    </div>

    <section className="space-y-5 px-4 py-5">
      <div className="space-y-1 text-center">
        <h2 className="text-[17px] font-bold text-foreground">اپلیکیشن اول‌کشاورز</h2>
        <p className="mx-auto max-w-xs text-[12px] leading-6 text-muted-foreground">
          بازار محصولات، آگهی‌ها و خدمات کشاورزی؛ همیشه همراه شما
        </p>
      </div>

      <div className="space-y-2.5">
        <a
          href={ANDROID_APK_URL}
          download
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-[14px] font-bold text-primary-foreground transition active:scale-[0.99]"
        >
          <Download className="size-4.5" />
          دانلود مستقیم اندروید
        </a>

        <button
          type="button"
          onClick={onOpenGuide}
          className="flex w-full items-center justify-center gap-2 py-2 text-[13px] font-semibold text-primary transition hover:text-primary/80"
        >
          <MonitorSmartphone className="size-4" />
          نصب نسخه وب‌اپ (PWA)
          <ChevronLeft className="size-3.5 opacity-60" />
        </button>
      </div>
    </section>
  </>
);
