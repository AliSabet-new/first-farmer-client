"use client";

import { Shimmer } from "@/components/ui/shimmer";

type PriceListMetaProps = {
  marketLabel: string;
  lastUpdateLabel: string | null;
  validityLabel: string;
  loading?: boolean;
  isExpired?: boolean;
  expiringSoon?: boolean;
};

export const PriceListMeta = ({
  marketLabel,
  lastUpdateLabel,
  validityLabel,
  loading,
  isExpired,
  expiringSoon,
}: PriceListMetaProps) => {
  const showAlert = !loading && (isExpired || expiringSoon);

  return (
    <div className="px-4 pb-3 pt-4" dir="rtl">
      <div className="flex items-center gap-2">
        <span aria-hidden className="block h-5 w-1 rounded-full bg-newreezGreen" />
        <h2 className="text-sm font-semibold text-gray-900">لیست قیمت رسمی</h2>
      </div>

      <p className="mt-1 px-3 text-xs text-gray-500">
        میدان مرکزی میوه و تره‌بار · <span className="font-semibold">{marketLabel}</span>
      </p>

      {loading ? (
        <div className="mt-2 flex gap-2 px-3">
          <Shimmer className="h-3 w-28" />
          <Shimmer className="h-3 w-24" />
        </div>
      ) : (
        <p className="mt-2 px-3 text-xs text-gray-600">
          <span>بروزرسانی: </span>
          <span className="font-semibold text-gray-800">{lastUpdateLabel ?? "—"}</span>
          <span className="mx-2 text-gray-300">|</span>
          <span>اعتبار: </span>
          <span className={isExpired ? "font-semibold text-red-600" : "font-semibold text-gray-800"}>
            {validityLabel}
          </span>
        </p>
      )}

      {showAlert ? (
        <p
          className={
            isExpired
              ? "mx-3 mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-semibold text-red-800"
              : "mx-3 mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs font-semibold text-amber-900"
          }
        >
          {isExpired
            ? "این لیست منقضی شده — برای قیمت امروز با پشتیبانی تماس بگیرید"
            : "اعتبار این لیست به‌زودی تمام می‌شود"}
        </p>
      ) : null}
    </div>
  );
};
