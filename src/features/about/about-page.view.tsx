"use client";

import Image from "next/image";

import { AppLogo } from "@/components/app-logo";
import { ABOUT_FALLBACK, APP_VERSION } from "@/features/about/about.config";
import { useLandingAbout } from "@/features/home/components/landing-about/api/use-landing-about.api";
import { InfoPageShell } from "@/features/info-pages/components/info-page-shell.view";

export const AboutPageView = () => {
  const { data, isLoading } = useLandingAbout();
  const item = data ?? ABOUT_FALLBACK;
  const heading = [item.title, item.subtitle].filter(Boolean).join(" ");

  return (
    <InfoPageShell title="درباره اول‌کشاورز" showTabBar>
      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        {item.outerImageUrl ? (
          <div className="relative aspect-[16/10] w-full bg-muted">
            <Image
              src={item.outerImageUrl}
              alt={heading || "درباره اول‌کشاورز"}
              fill
              className="object-cover"
              sizes="(max-width: 448px) 100vw, 448px"
              priority
            />
          </div>
        ) : (
          <div className="flex aspect-[16/10] items-center justify-center bg-gradient-to-b from-primary/10 to-background">
            <div className="flex size-24 items-center justify-center rounded-3xl bg-primary/10 ring-1 ring-primary/15">
              <AppLogo className="scale-125" />
            </div>
          </div>
        )}

        <div className="space-y-4 p-5">
          {isLoading ? (
            <div className="space-y-2">
              <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
            </div>
          ) : (
            <>
              {heading ? (
                <h2 className="text-center text-base font-bold text-foreground">{heading}</h2>
              ) : null}
              {item.body ? (
                <p className="text-justify text-sm leading-8 text-muted-foreground">{item.body}</p>
              ) : null}
            </>
          )}
        </div>
      </section>

      <p className="text-center text-xs font-medium text-muted-foreground">
        نسخه: {APP_VERSION}
      </p>
    </InfoPageShell>
  );
};
