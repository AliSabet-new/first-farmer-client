"use client";

import { ChevronRight } from "lucide-react";

import { TrustSeals } from "@/components/app-header/components/trust-seals";
import { Image } from "@/components/app-image";
import {
  ABOUT_BODY,
  ABOUT_HERO_IMAGE,
  ABOUT_TITLE,
  APP_VERSION,
} from "@/features/about/about.config";
import { useNavigateBack } from "@/hooks/use-navigate-back";

export const AboutPageView = () => {
  const goBack = useNavigateBack("/");

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-x-hidden" dir="rtl">
      <div className="border-b border-gray-700 px-3 py-3">
        <div className="relative flex w-full items-center justify-between">
          <button
            onClick={goBack}
            className="flex w-8 justify-end text-gray-700"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h3 className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-center font-semibold">
            درباره اول کشاورز!
          </h3>
          <div className="w-8" />
        </div>
      </div>

      <div className="flex w-full flex-1 flex-col items-center justify-center px-4">
        <div className="mt-6 w-full">
          <Image
            src={ABOUT_HERO_IMAGE}
            alt="about"
            width={1200}
            height={800}
            className="h-auto w-full rounded-lg object-cover"
            priority
          />
        </div>

        <div className="mt-5 w-full space-y-3 text-center">
          <h3 className="text-lg font-semibold">{ABOUT_TITLE}</h3>
          <p className="text-[0.95rem] leading-relaxed text-gray-700">{ABOUT_BODY}</p>
        </div>
      </div>

      <div className="mt-auto w-full px-4 pb-4">
        <TrustSeals className="border-t-0 pt-2" />
      </div>

      <div className="flex w-full items-center justify-center pb-4">
        <span className="font-[550] text-gray-700">نسخه: {APP_VERSION}</span>
      </div>
    </div>
  );
};
