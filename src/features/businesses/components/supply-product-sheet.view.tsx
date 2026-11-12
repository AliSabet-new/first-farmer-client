"use client";

import { Boxes, MapPin, Package, Scale, Sprout, X } from "lucide-react";

import { Image, ListingImage } from "@/components/app-image";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { supplierListingBuyHref } from "@/features/businesses/api/listing-owner-path";
import type { BusinessProductCardItem } from "@/features/businesses/utils/business-product-card.utils";
import type { SupplyStack } from "@/features/marketplace/api/use-marketplace.api";
import { cn } from "@/lib/utils";

type SupplyProductSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: BusinessProductCardItem | null;
  businessName: string;
  businessLogoUrl?: string | null;
  canInquire: boolean;
  onInquire: (product?: BusinessProductCardItem) => void;
  stack?: SupplyStack;
};

type SpecItem = { label: string | null; value: string };

const parseSpecLine = (specLine?: string | null): SpecItem[] => {
  if (!specLine) return [];
  return specLine
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const separator = part.indexOf(":");
      if (separator <= 0) return { label: null, value: part };
      return {
        label: part.slice(0, separator).trim(),
        value: part.slice(separator + 1).trim(),
      };
    })
    .filter((item) => item.value.length > 0);
};

export const SupplyProductSheet = ({
  open,
  onOpenChange,
  product,
  businessName,
  businessLogoUrl,
  canInquire,
  onInquire,
  stack = "PRODUCT",
}: SupplyProductSheetProps) => {
  // مبدأ/منشأ only for produce (region) and inputs (domestic/import) — never seller city.
  const origin =
    stack === "PRODUCT" || stack === "INPUTS"
      ? product?.originLabel?.trim() || null
      : null;

  const tiles = product
    ? (
        [
          {
            id: "minOrder",
            icon: Scale,
            label: "حداقل سفارش",
            value: product.minOrderValue,
          },
          {
            id: "capacity",
            icon: Boxes,
            label: "ظرفیت تأمین",
            value: product.weightLabel,
          },
          ...(origin
            ? ([
                {
                  id: "origin",
                  icon: MapPin,
                  label: stack === "INPUTS" ? "منشأ" : "مبدأ",
                  value: origin,
                },
              ] as const)
            : []),
        ] as const
      ).filter(
        (tile) =>
          Boolean(tile.value) &&
          !(
            product.hasBuyLink &&
            (tile.id === "minOrder" || tile.id === "capacity")
          ),
      )
    : [];

  const specItems = parseSpecLine(product?.specLine);
  const specTags = specItems.filter((item) => !item.label);
  const specRows = specItems.filter((item) => item.label);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        hideCloseButton
        className="mx-auto flex max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-[1.75rem] border-0 bg-white p-0"
      >
        {product ? (
          <>
            <SheetTitle className="sr-only">{product.title}</SheetTitle>
            <SheetDescription className="sr-only">
              جزئیات کامل این آیتم از {businessName}
            </SheetDescription>

            <div dir="rtl" className="shrink-0 px-3 pb-1 pt-2.5">
              <span
                aria-hidden
                className="mx-auto mb-2.5 block h-1 w-9 rounded-full bg-[#dde5da]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#5c6b61] transition hover:bg-[#f0f5ed] active:scale-95"
                  aria-label="بستن"
                >
                  <X className="size-4.5" />
                </button>
                <span className="inline-flex min-w-0 flex-1 items-center justify-end gap-1.5 text-[11px] font-bold text-[#66756b]">
                  <span className="truncate">{businessName}</span>
                  <span className="relative size-6 shrink-0 overflow-hidden rounded-full bg-[#eef3ec]">
                    {businessLogoUrl ? (
                      <Image
                        src={businessLogoUrl}
                        alt=""
                        fill
                        unoptimized
                        sizes="24px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex size-full items-center justify-center text-[10px] font-black text-emerald-800/60">
                        {businessName.trim().charAt(0)}
                      </span>
                    )}
                  </span>
                </span>
              </div>
            </div>

            <div dir="rtl" className="min-h-0 flex-1 overflow-y-auto scrollbar-none">
              <div className="px-4 pt-1">
                <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[1.35rem] bg-[#eef4ec] ring-1 ring-emerald-950/8">
                  {product.coverImageUrl ? (
                    <ListingImage
                      kind="product"
                      src={product.coverImageUrl}
                      alt={product.title}
                      fill
                      unoptimized
                      sizes="(max-width: 28rem) 100vw, 448px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex size-full flex-col items-center justify-center gap-2 text-emerald-800/20">
                      <Package className="size-10" />
                      <span className="text-[10px] font-bold">بدون تصویر</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-4 pb-6 pt-4">
                <h2 className="text-[18px] font-black leading-8 text-[#152219]">
                  {product.title}
                </h2>

                {specTags.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {specTags.slice(0, 3).map((tag) => (
                      <span
                        key={tag.value}
                        className="max-w-[10rem] truncate rounded-full bg-[#f2f6f0] px-2.5 py-1 text-[10.5px] font-semibold text-[#5d6c63]"
                      >
                        {tag.value}
                      </span>
                    ))}
                  </div>
                ) : null}

                {product.priceFromValue || product.priceLabel ? (
                  <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-linear-to-l from-emerald-50 to-lime-50/50 px-4 py-3.5">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-emerald-700/70">
                        {product.hasBuyLink
                          ? "قیمت"
                          : product.priceLabel
                            ? "قیمت پایه"
                            : "قیمت"}
                      </p>
                      <p className="mt-1 truncate text-[17px] font-black leading-7 text-[#123a22]">
                        {product.discountedPriceLabel ||
                          product.priceFromValue ||
                          product.priceLabel}
                      </p>
                      {product.discountPercent != null &&
                      product.discountPercent > 0 &&
                      product.originalPriceFromValue ? (
                        <p className="mt-0.5 text-[11px] text-slate-400 line-through tabular-nums">
                          {product.originalPriceFromValue}
                        </p>
                      ) : null}
                    </div>
                    {product.discountPercent != null && product.discountPercent > 0 ? (
                      <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-600 ring-1 ring-rose-100">
                        {product.discountPercent.toLocaleString("fa-IR")}٪ تخفیف
                      </span>
                    ) : product.isNegotiable && !product.hasBuyLink ? (
                      <span className="shrink-0 rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200/70">
                        قابل مذاکره
                      </span>
                    ) : null}
                  </div>
                ) : null}

                {tiles.length > 0 ? (
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {tiles.map((tile, index) => (
                      <div
                        key={tile.id}
                        className={cn(
                          "rounded-2xl bg-[#f5f9f4] px-3.5 py-3",
                          tiles.length % 2 === 1 &&
                            index === tiles.length - 1 &&
                            "col-span-2",
                        )}
                      >
                        <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[#8b968f]">
                          <tile.icon className="size-3 text-emerald-600/80" />
                          {tile.label}
                        </span>
                        <p className="mt-1 truncate text-[12.5px] font-bold text-[#2b3a31]">
                          {tile.value}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}

                {specRows.length > 0 ? (
                  <div className="mt-4">
                    <div className="mb-2 flex items-center gap-1.5">
                      <Sprout className="size-3.5 text-primary" />
                      <h3 className="text-[12.5px] font-extrabold text-[#22312a]">
                        مشخصات
                      </h3>
                    </div>
                    <div className="divide-y divide-emerald-950/6 rounded-2xl border border-emerald-950/8">
                      {specRows.map((row) => (
                        <div
                          key={`${row.label}-${row.value}`}
                          className="flex items-start gap-3 px-4 py-2.5"
                        >
                          <span className="shrink-0 text-[11.5px] text-[#8b968f]">
                            {row.label}
                          </span>
                          <span className="min-w-0 flex-1 text-left text-[12px] font-bold leading-6 text-[#2b3a31]">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {specTags.length > 3 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {specTags.slice(3).map((tag) => (
                      <span
                        key={tag.value}
                        className="rounded-full bg-[#f2f6f0] px-2.5 py-1 text-[10.5px] font-semibold text-[#5d6c63]"
                      >
                        {tag.value}
                      </span>
                    ))}
                  </div>
                ) : null}

                {canInquire && !product.hasBuyLink ? (
                  <p className="mt-4 rounded-2xl bg-[#fbfaf5] px-4 py-3 text-[11px] leading-6 text-[#8b8578] ring-1 ring-amber-100/70">
                    قیمت و موجودی این{" "}
                    {stack === "INPUTS"
                      ? "نهاده"
                      : stack === "EQUIPMENT"
                        ? "تجهیزات"
                        : "محصول"}{" "}
                    با استعلام
                    به‌روزرسانی می‌شود. پاسخ تأمین‌کننده در بخش گفتگوها برای شما
                    ارسال می‌شود.
                  </p>
                ) : null}
              </div>
            </div>

            {product.hasBuyLink ? (
              <div
                dir="rtl"
                className="shrink-0 border-t border-emerald-950/7 bg-white px-4 pb-4 pt-3"
              >
                <Button asChild className="h-12 w-full truncate rounded-2xl bg-primary text-[13px] font-extrabold shadow-[0_8px_20px_rgba(0,106,55,0.2)]">
                  <a
                    href={supplierListingBuyHref(stack, product.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    خرید از {businessName.trim() || "فروشگاه"}
                  </a>
                </Button>
              </div>
            ) : canInquire ? (
              <div
                dir="rtl"
                className="shrink-0 border-t border-emerald-950/7 bg-white px-4 pb-4 pt-3"
              >
                <Button
                  type="button"
                  className="h-12 w-full rounded-2xl bg-primary text-[13px] font-extrabold shadow-[0_8px_20px_rgba(0,106,55,0.2)] transition active:scale-[0.99]"
                  onClick={() => {
                    onOpenChange(false);
                    onInquire(product);
                  }}
                >
                  استعلام قیمت و موجودی
                </Button>
              </div>
            ) : null}
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
};
