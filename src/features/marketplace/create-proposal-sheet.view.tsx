"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { BusinessProfile } from "@/features/businesses/types";
import {
  PRICE_UNIT_LABELS,
  SUPPLIER_APPLICATION_CATEGORY_LABELS,
  resolveBusinessServiceCategory,
} from "@/features/businesses/utils/marketplace-labels.utils";
import { useCreateProposal } from "@/features/marketplace/api/use-marketplace.api";
import { toQuantityNumber } from "@/features/marketplace/marketplace-request.utils";
import type { PriceUnit } from "@/features/businesses/types";

type CreateProposalSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: number;
  requestTitle: string;
  businesses: BusinessProfile[];
  remainingQuantity?: number | string | null;
  unit?: PriceUnit | null;
  supplierProductId?: number | null;
  isPriceInquiry?: boolean;
  stack?: "PRODUCT" | "INPUTS";
};

export const CreateProposalSheet = ({
  open,
  onOpenChange,
  requestId,
  requestTitle,
  businesses,
  remainingQuantity,
  unit,
  supplierProductId,
  isPriceInquiry = false,
  stack = "PRODUCT",
}: CreateProposalSheetProps) => {
  const { mutate: createProposal, isPending } = useCreateProposal(stack);
  const [businessId, setBusinessId] = useState(businesses[0]?.id ?? 0);
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("");
  const [availableQty, setAvailableQty] = useState("");

  const maxQty = toQuantityNumber(remainingQuantity);
  const unitLabel = unit ? PRICE_UNIT_LABELS[unit] : "";

  useEffect(() => {
    if (!open) return;
    setBusinessId(businesses[0]?.id ?? 0);
    if (maxQty > 0) setAvailableQty(String(maxQty));
  }, [open, businesses, maxQty]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(availableQty);
    if (!price || !businessId) return;
    if (!isPriceInquiry && (!Number.isFinite(qty) || qty <= 0)) return;
    if (!isPriceInquiry && maxQty > 0 && qty > maxQty) return;

    createProposal(
      {
        requestId,
        businessId,
        price: Number(price),
        message: message.trim() || undefined,
        deliveryDays: deliveryDays ? Number(deliveryDays) : undefined,
        availableQty: Number.isFinite(qty) && qty > 0 ? qty : undefined,
        listingId: supplierProductId ?? undefined,
        stack,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          setPrice("");
          setMessage("");
          setDeliveryDays("");
          setAvailableQty("");
        },
      },
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        hideCloseButton
        overlayClassName="z-[300]"
        className="z-[310] mx-auto max-h-[90dvh] w-full max-w-md gap-0 overflow-hidden rounded-t-3xl border-0 px-0 pb-6 pt-2"
      >
        <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
        <SheetHeader className="px-5 pb-0 pt-3 text-right">
          <SheetTitle className="text-base">
            {isPriceInquiry ? "پاسخ استعلام" : "پیشنهاد برای"}: {requestTitle}
          </SheetTitle>
          {maxQty > 0 ? (
            <p className="text-[12px] font-normal text-muted-foreground">
              مقدار: {maxQty.toLocaleString("fa-IR")}
              {unitLabel ? ` ${unitLabel}` : ""}
            </p>
          ) : null}
        </SheetHeader>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 px-5" dir="rtl">
          {businesses.length > 1 ? (
            <div>
              <label className="text-[13px] font-medium">از طرف کدام کسب‌وکار؟</label>
              <select
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                value={businessId}
                onChange={(e) => setBusinessId(Number(e.target.value))}
                required
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ·{" "}
                    {SUPPLIER_APPLICATION_CATEGORY_LABELS[resolveBusinessServiceCategory(b)]}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          <div>
            <label className="text-[13px] font-medium">قیمت پیشنهادی (تومان)</label>
            <Input
              className="mt-1"
              type="number"
              dir="ltr"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>
          {isPriceInquiry ? null : (
            <div>
              <label className="text-[13px] font-medium">
                مقدار قابل تأمین{unitLabel ? ` (${unitLabel})` : ""}
              </label>
              <Input
                className="mt-1"
                type="number"
                dir="ltr"
                min={0}
                max={maxQty > 0 ? maxQty : undefined}
                value={availableQty}
                onChange={(e) => setAvailableQty(e.target.value)}
                required
              />
            </div>
          )}
          <div>
            <label className="text-[13px] font-medium">زمان تحویل (روز)</label>
            <Input
              className="mt-1"
              type="number"
              dir="ltr"
              value={deliveryDays}
              onChange={(e) => setDeliveryDays(e.target.value)}
            />
          </div>
          <div>
            <label className="text-[13px] font-medium">پیام (اختیاری)</label>
            <Textarea
              className="mt-1"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            className="w-full rounded-lg"
            disabled={
              isPending || !businessId || !price || (!isPriceInquiry && !availableQty)
            }
          >
            {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            {isPriceInquiry ? "ارسال پاسخ" : "ارسال پیشنهاد"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
};
