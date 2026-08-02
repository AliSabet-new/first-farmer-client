"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
import { PRICE_UNIT_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import { useCreatePriceInquiry } from "@/features/marketplace/api/use-marketplace.api";
import { useProfile } from "@/features/profile/api/use-profile.api";
import type { PriceUnit } from "@/features/businesses/types";

type PriceInquirySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: {
    id: number;
    title: string;
    unit?: PriceUnit | string | null;
  } | null;
  businessSlug: string;
};

export const PriceInquirySheet = ({
  open,
  onOpenChange,
  product,
  businessSlug,
}: PriceInquirySheetProps) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const createInquiry = useCreatePriceInquiry();
  const [quantity, setQuantity] = useState("");
  const [description, setDescription] = useState("");

  const unitLabel =
    product?.unit && product.unit in PRICE_UNIT_LABELS
      ? PRICE_UNIT_LABELS[product.unit as PriceUnit]
      : product?.unit
        ? String(product.unit)
        : "";

  useEffect(() => {
    if (!open || !product) return;
    setQuantity("");
    setDescription(`قیمت محصول «${product.title}» رو می‌خواستم بدونم`);
  }, [open, product]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!product) return;

    if (!profile?.id) {
      router.push(
        `/auth/signin?backlink=${encodeURIComponent(`/businesses/${businessSlug}`)}`,
      );
      return;
    }

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) return;

    createInquiry.mutate(
      {
        supplierProductId: product.id,
        quantity: qty,
        description: description.trim() || undefined,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          router.push("/chats?tab=inquiries");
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
          <SheetTitle className="text-base">استعلام قیمت</SheetTitle>
          {product ? (
            <p className="text-[12px] font-normal text-muted-foreground">{product.title}</p>
          ) : null}
        </SheetHeader>

        <form className="mt-4 space-y-4 px-5" onSubmit={handleSubmit}>
          <label className="block space-y-1.5">
            <span className="text-[12px] font-medium text-foreground">مقدار</span>
            <div className="flex items-center gap-2">
              <Input
                inputMode="decimal"
                dir="ltr"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                placeholder="مثلاً 10"
                className="rounded-xl"
                required
              />
              {unitLabel ? (
                <span className="shrink-0 text-[12px] text-muted-foreground">{unitLabel}</span>
              ) : null}
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-[12px] font-medium text-foreground">توضیح</span>
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              className="resize-none rounded-xl"
            />
          </label>

          <Button
            type="submit"
            className="w-full rounded-2xl"
            disabled={createInquiry.isPending || !quantity}
          >
            {createInquiry.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                در حال ارسال...
              </>
            ) : (
              "ارسال استعلام"
            )}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
};
