"use client";

import { Circle, MessageCircle, Phone, X } from "lucide-react";

import { TrustSeals } from "@/components/app-header/components/trust-seals";
import {
  SUPPORT_PHONE,
  SUPPORT_RUBIKA_URL,
} from "@/components/app-header/config";
import { SupportChatButton } from "@/components/support-chat-button";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import type { SupportDrawerProps } from "@/components/app-header/components/support-drawer/types";

const WELCOME_DRAWER_BULLETS = [
  "به بقیه کشاورزا انگیزه میدی،",
  "به خریدار مسیر درست رو نشون میدی،",
  "و برای خودت فرصت دیده‌شدن و فروش مستقیم.",
] as const;

export const SupportDrawer = ({ open, onOpenChange }: SupportDrawerProps) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        hideCloseButton
        overlayClassName="z-[300]"
        className={cn(
          "z-[310] mx-auto h-auto max-h-[90vh] w-full max-w-md gap-0 overflow-hidden rounded-t-3xl border-0 px-0 pb-6 pt-2 shadow-[0_-8px_40px_rgba(0,0,0,0.12)]",
        )}
      >
        <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
        <SheetHeader className="sr-only">
          <SheetTitle>پیام خوش‌آمدگویی</SheetTitle>
        </SheetHeader>

        <SheetClose
          type="button"
          className="absolute end-3 top-3 z-20 flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="بستن"
        >
          <X className="size-5" strokeWidth={2.25} />
        </SheetClose>

        <div className="scrollbar-none relative max-h-[min(80vh,40rem)] overflow-y-auto px-2 leading-relaxed" dir="rtl">
          <div className="rounded-2xl border border-border/60 bg-background p-4 text-center shadow-sm">
            <p className="text-xl font-bold text-foreground">سلام!</p>
            <p className="mt-1 text-base font-semibold text-foreground">
              من پشتیبان &quot;اول کشاورزم&quot;.
            </p>
            {/* <p className="mt-3 text-[15px] text-muted-foreground">
              اینجاییم تا{" "}
              <span className="font-semibold text-primary">
                زمین، محصول و بازار
              </span>
              {" "}
              رو یه قدم به هم نزدیک‌تر کنیم.
            </p>
            <p className="mt-3 text-sm font-semibold text-foreground">
              با ثبت محصول یا آگهیت:
            </p>

            <div className="mt-2 space-y-2">
              {WELCOME_DRAWER_BULLETS.map((bullet) => (
                <p
                  key={bullet}
                  className="flex items-start justify-center gap-2.5 text-[15px] text-muted-foreground"
                >
                  <Circle
                    size={10}
                    className="mt-1.5 shrink-0 fill-primary text-primary"
                  />
                  <span>{bullet}</span>
                </p>
              ))}
            </div>

            <p className="mt-4 text-[15px] text-muted-foreground">
              هر محصولی که روی نقشه ثبت می‌کنی،
            </p>
            <p className="text-[15px] text-muted-foreground">
              یه قَدمه به سمت کشاورزی هوشمندتر و بازار منصفانه‌تر.
            </p> */}
            {/* <p className="mt-4 text-center text-base font-extrabold text-primary">
              به دنیای اول کشاورز خوش اومدی.
            </p> */}
          </div>

          <div className="space-y-2 pt-2">
            <SupportChatButton
              variant="drawer"
              onBeforeOpen={() => onOpenChange(false)}
            />

            <Button
              type="button"
              onClick={() => {
                window.location.href = `tel:${SUPPORT_PHONE}`;
              }}
              className="flex w-full items-center justify-center gap-2 py-6 text-base font-semibold"
            >
              <Phone className="size-5" />
              تماس با ما
            </Button>

            {/* <Button
              type="button"
              variant="secondary"
              onClick={() => {
                window.open(SUPPORT_RUBIKA_URL, "_blank", "noopener,noreferrer");
              }}
              className="flex w-full items-center justify-center gap-2 py-6 text-base font-semibold"
            >
              <MessageCircle className="size-5" />
              چت در روبیکا
            </Button> */}
          </div>

          <TrustSeals />
        </div>
      </SheetContent>
    </Sheet>
  );
};
