"use client";

import { Phone, X } from "lucide-react";

import {
  SUPPORT_PHONE,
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

export const SupportDrawer = ({ open, onOpenChange }: SupportDrawerProps) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        hideCloseButton
        overlayClassName="z-[300]"
        className={cn(
          "z-[310] mx-auto h-auto max-h-[90vh] w-full max-w-md gap-0 overflow-hidden rounded-t-[1.75rem] border-0 px-0 pb-6 pt-2 shadow-[0_-12px_48px_rgba(0,0,0,0.14)]",
        )}
      >
        <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/25" />
        <SheetHeader className="sr-only">
          <SheetTitle>پشتیبانی</SheetTitle>
        </SheetHeader>

        <SheetClose
          type="button"
          className="absolute end-4 top-4 z-20 flex size-9 items-center justify-center rounded-full bg-white/80 text-muted-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-white hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="بستن"
        >
          <X className="size-5" strokeWidth={2.25} />
        </SheetClose>

        <div className="scrollbar-none relative max-h-[min(80vh,36rem)] overflow-y-auto px-4 pt-2" dir="rtl">
          <div className="relative overflow-hidden rounded-3xl border border-emerald-100/80 bg-gradient-to-b from-emerald-50/90 via-white to-white px-5 pb-5 pt-6 text-center shadow-[0_8px_30px_rgba(16,185,129,0.08)]">
            <div
              aria-hidden
              className="pointer-events-none absolute -left-8 -top-8 size-28 rounded-full bg-emerald-200/30 blur-2xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-10 -right-6 size-32 rounded-full bg-teal-100/40 blur-2xl"
            />

            <div className="relative mx-auto mb-4 flex size-16 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_rgba(16,185,129,0.15)] ring-1 ring-emerald-100">
              <img src="/support/support.png" alt="" className="size-14 object-contain" />
            </div>

            <p className="relative text-sm font-semibold text-emerald-700">پشتیبانی اول کشاورز</p>
            <p className="relative mt-3 text-[15px] leading-8 text-foreground">
              کاربر گرامی، در اولین فرصت پاسخگوی شما خواهیم بود.
            </p>

           
          </div>

          <div className="mt-4 space-y-2.5">
            <SupportChatButton
              variant="drawer"
              onBeforeOpen={() => onOpenChange(false)}
              className="h-14 rounded-2xl bg-emerald-600 text-base font-bold shadow-[0_10px_24px_rgba(5,150,105,0.22)] hover:bg-emerald-700"
            />

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                window.location.href = `tel:${SUPPORT_PHONE}`;
              }}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-gray-200 bg-white text-base font-semibold text-gray-800 shadow-sm hover:bg-gray-50"
            >
              <Phone className="size-5 text-emerald-600" />
              تماس با ما
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
