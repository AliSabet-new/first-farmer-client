"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";

import { Link } from "@/components/link";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";
import {
  readCompareSelection,
  writeCompareSelection,
  type CompareSelectionItem,
} from "@/features/compare/compare.storage";
import { trackCompareEvent } from "@/features/compare/compare.analytics";

import "@/features/compare/compare-ui.css";

function sourceLabel(type: CompareSelectionItem["sourceType"]) {
  if (type === "farmer_product") return "محصول";
  if (type === "classified_ad") return "آگهی";
  return "تأمین";
}

export const CompareTrayView = () => {
  const router = useRouter();
  const [items, setItems] = useState<CompareSelectionItem[]>([]);

  useEffect(() => {
    setItems(readCompareSelection());
    trackCompareEvent("comparison_opened");
  }, []);

  const units = useMemo(
    () => new Set(items.map((i) => (i.unit ?? "").trim()).filter(Boolean)),
    [items],
  );
  const comparable = units.size <= 1;
  const priced = items.filter((i) => i.price != null);
  const cheapest =
    comparable && priced.length > 0
      ? priced.reduce((a, b) => ((a.price ?? Infinity) <= (b.price ?? Infinity) ? a : b))
      : null;

  const remove = (item: CompareSelectionItem) => {
    const next = items.filter(
      (c) => !(c.sourceType === item.sourceType && c.id === item.id),
    );
    writeCompareSelection(next);
    setItems(next);
  };

  const clear = () => {
    writeCompareSelection([]);
    setItems([]);
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-[#eef3ec] pb-28" dir="rtl">
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-[#146b3a]/10 bg-[#eef3ec]/90 px-3 py-2.5 backdrop-blur-md">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex size-9 items-center justify-center rounded-full bg-white/80 text-[#146b3a] shadow-sm ring-1 ring-black/[0.04]"
          aria-label="بازگشت"
        >
          <ChevronRight className="size-5" />
        </button>
        <h1 className="flex-1 text-center compare-display text-[15px] font-bold">مقایسه عرضه‌ها</h1>
        {items.length > 0 ? (
          <button type="button" onClick={clear} className="text-[11px] font-medium text-muted-foreground">
            پاک کردن
          </button>
        ) : (
          <span className="size-9" />
        )}
      </header>

      <main className="space-y-3 px-4 py-4">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#146b3a]/20 bg-white/70 px-4 py-14 text-center">
            <p className="text-sm text-muted-foreground">هنوز عرضه‌ای برای مقایسه انتخاب نشده است.</p>
            <button
              type="button"
              onClick={() => router.push("/compare")}
              className="mt-4 rounded-full bg-[#146b3a] px-4 py-2 text-xs font-bold text-white"
            >
              بازگشت به نبض بازار
            </button>
          </div>
        ) : (
          <>
            {!comparable ? (
              <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-[11px] leading-5 text-amber-950 ring-1 ring-amber-200/80">
                قابل مقایسه نیست — واحد اندازه‌گیری یکسان نیست. قیمت‌ها را فقط به‌عنوان مرجع
                جداگانه ببین.
              </p>
            ) : cheapest ? (
              <p className="compare-rise rounded-xl bg-[#e7f4ec] px-3.5 py-2.5 text-[11px] leading-5 text-[#0f5c32] ring-1 ring-[#146b3a]/15">
                کمترین قیمت در این انتخاب:{" "}
                <span className="font-bold">{cheapest.title}</span> —{" "}
                {formatCurrency(cheapest.price)} تومان
              </p>
            ) : null}

            <div className="space-y-2.5">
              {items.map((item, index) => {
                const isCheapest =
                  cheapest &&
                  item.sourceType === cheapest.sourceType &&
                  item.id === cheapest.id;
                return (
                  <div
                    key={`${item.sourceType}:${item.id}`}
                    className={cn(
                      "compare-rise relative overflow-hidden rounded-2xl bg-white p-3.5 shadow-sm ring-1",
                      isCheapest ? "ring-[#146b3a]/35" : "ring-black/[0.04]",
                    )}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    {isCheapest && comparable ? (
                      <span className="absolute start-0 top-0 rounded-ee-xl bg-[#146b3a] px-2 py-0.5 text-[9px] font-bold text-white">
                        کمترین
                      </span>
                    ) : null}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <Link
                          href={item.href}
                          className="inline-flex max-w-full items-center gap-1 text-sm font-bold text-foreground hover:text-[#146b3a]"
                        >
                          <span className="truncate">{item.title}</span>
                          <ChevronLeft className="size-3.5 shrink-0 opacity-50" />
                        </Link>
                        <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                            {sourceLabel(item.sourceType)}
                          </span>
                          {item.trustLevel != null && item.trustLevel >= 2 ? (
                            <span className="rounded-full bg-[#e7f4ec] px-2 py-0.5 font-semibold text-[#0f5c32]">
                              تأییدشده
                            </span>
                          ) : null}
                          {item.isSpecialSale ? (
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">
                              ویژه
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(item)}
                        className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
                        aria-label="حذف"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#eef3ec] pt-3 text-center">
                      <div>
                        <p className="text-[10px] text-muted-foreground">قیمت</p>
                        <p
                          className={cn(
                            "mt-0.5 text-xs font-bold tabular-nums",
                            !comparable && "text-muted-foreground",
                            isCheapest && comparable && "text-[#0f5c32]",
                          )}
                        >
                          {item.price != null ? formatCurrency(item.price) : "استعلام"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-muted-foreground">شهر</p>
                        <p className="mt-0.5 truncate text-xs font-semibold">{item.cityName ?? "—"}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <ul className="space-y-1.5 rounded-2xl bg-white p-3.5 text-[11px] leading-5 text-muted-foreground shadow-sm ring-1 ring-black/[0.04]">
              <li>• حداکثر ۳ مورد قابل انتخاب است.</li>
              <li>• فروش ویژه و استعلام‌محور را جدا از قیمت میدان در نظر بگیر.</li>
              <li>• برای اقدام، روی عنوان هر مورد بزن و به صفحه اصلی‌اش برو.</li>
            </ul>
          </>
        )}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};
