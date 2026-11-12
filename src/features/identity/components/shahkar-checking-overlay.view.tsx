"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ShieldCheck } from "lucide-react";

import { Z_INDEX } from "@/constants";

const STATUS_LINES = [
  "در حال بررسی کد ملی…",
  "تطبیق با شماره موبایل حساب…",
  "استعلام شاهکار در جریان است…",
] as const;

type ShahkarCheckingOverlayProps = {
  open: boolean;
};

export const ShahkarCheckingOverlay = ({ open }: ShahkarCheckingOverlayProps) => {
  const [mounted, setMounted] = useState(false);
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setLineIndex(0);
      return;
    }
    const id = window.setInterval(() => {
      setLineIndex((prev) => (prev + 1) % STATUS_LINES.length);
    }, 1600);
    return () => window.clearInterval(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center bg-slate-950/45 px-6 backdrop-blur-[6px]"
      style={{ zIndex: Z_INDEX.dialog }}
      role="alertdialog"
      aria-modal="true"
      aria-busy="true"
      aria-live="polite"
      aria-label="در حال استعلام شاهکار"
      dir="rtl"
    >
      <div className="relative w-full max-w-[19rem] overflow-hidden rounded-[1.75rem] border border-emerald-100/80 bg-white p-6 shadow-[0_24px_60px_-28px_rgba(6,78,59,0.55)]">
        <div
          className="pointer-events-none absolute -top-16 left-1/2 size-40 -translate-x-1/2 rounded-full bg-emerald-400/20 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-20 right-0 size-36 rounded-full bg-teal-300/15 blur-3xl"
          aria-hidden
        />

        <div className="relative mx-auto mb-5 flex size-20 items-center justify-center">
          <span
            className="absolute inset-0 rounded-full border-2 border-emerald-100"
            aria-hidden
          />
          <span
            className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-emerald-600 border-r-emerald-400/70"
            aria-hidden
          />
          <span
            className="absolute inset-2 animate-pulse rounded-full bg-emerald-50"
            aria-hidden
          />
          <span className="relative flex size-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-[0_10px_24px_-10px_rgba(5,150,105,0.9)]">
            <ShieldCheck className="size-6" strokeWidth={2.2} />
          </span>
        </div>

        <div className="relative text-center">
          <p className="text-[15px] font-black text-slate-950">
            در حال تأیید هویت
          </p>
          <p className="mt-1.5 min-h-10 text-[12.5px] leading-6 text-slate-600 transition-opacity duration-300">
            {STATUS_LINES[lineIndex]}
          </p>
        </div>

        <div className="relative mt-5 h-1.5 overflow-hidden rounded-full bg-emerald-50">
          <div className="absolute inset-y-0 w-1/2 animate-[shahkarBar_1.15s_ease-in-out_infinite] rounded-full bg-linear-to-l from-emerald-500 via-teal-400 to-emerald-600" />
        </div>

        <p className="relative mt-4 text-center text-[11px] leading-5 text-slate-400">
          لطفاً چند لحظه صبر کنید؛ نتیجه همین‌جا نمایش داده می‌شود.
        </p>
      </div>

      <style>{`
        @keyframes shahkarBar {
          0% { transform: translateX(140%); }
          100% { transform: translateX(-240%); }
        }
      `}</style>
    </div>,
    document.body,
  );
};
