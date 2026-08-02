"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Image as ImageIcon, Loader2, Plus, Send, X } from "lucide-react";

import { Image } from "@/components/app-image";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import { followBusiness } from "@/features/business-follows/api/business-follows.api";
import { PRICE_UNIT_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";
import { useCreatePriceInquiry } from "@/features/marketplace/api/use-marketplace.api";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { profileDisplayName } from "@/features/profile/profile.utils";
import type { PriceUnit } from "@/features/businesses/types";
import { cn } from "@/lib/utils";

type PriceInquirySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: {
    id: number;
    title: string;
    unit?: PriceUnit | string | null;
    coverImageUrl?: string | null;
  } | null;
  businessSlug: string;
  businessName: string;
  businessId: number;
};

const buildTemplate = (productTitle: string, displayName: string) =>
  `سلام، به محصول «${productTitle}» علاقه‌مندم و قیمت و جزئیات بیشتر می‌خواستم. منتظر پاسخ شما هستم.\nبا احترام،\n${displayName}`;

export const PriceInquirySheet = ({
  open,
  onOpenChange,
  product,
  businessSlug,
  businessName,
  businessId,
}: PriceInquirySheetProps) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const createInquiry = useCreatePriceInquiry();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [quantity, setQuantity] = useState("");
  const [description, setDescription] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);
  const [followSupplier, setFollowSupplier] = useState(false);
  const [shareContact, setShareContact] = useState(true);

  const displayName = useMemo(
    () => (profile ? profileDisplayName(profile) : "خریدار"),
    [profile],
  );

  const unitLabel =
    product?.unit && product.unit in PRICE_UNIT_LABELS
      ? PRICE_UNIT_LABELS[product.unit as PriceUnit]
      : product?.unit
        ? String(product.unit)
        : "";

  useEffect(() => {
    if (!open || !product) return;
    setQuantity("");
    setDescription(buildTemplate(product.title, displayName));
    setAttachment(null);
    setAttachmentPreview(null);
    setFollowSupplier(false);
    setShareContact(true);
  }, [open, product, displayName]);

  useEffect(() => {
    if (!attachment) {
      setAttachmentPreview(null);
      return;
    }
    const url = URL.createObjectURL(attachment);
    setAttachmentPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [attachment]);

  const canSend = Boolean(product && quantity && description.trim() && !createInquiry.isPending);

  const handleSubmit = async () => {
    if (!product || !canSend) return;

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
        description: description.trim(),
        shareContact,
        referenceImage: attachment,
      },
      {
        onSuccess: async () => {
          if (followSupplier && businessId > 0) {
            try {
              await followBusiness(businessId);
            } catch {
              // inquiry already sent — follow is optional
            }
          }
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
        className="z-[310] mx-auto flex h-[92dvh] max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-3xl border-0 p-0"
      >
        <header className="flex shrink-0 items-center gap-2 border-b border-border/70 px-3 py-2.5">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label="بستن"
          >
            <X className="size-5" />
          </button>
          <h2 className="min-w-0 flex-1 text-center text-[15px] font-bold text-foreground">
            ارسال استعلام
          </h2>
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={!canSend}
            className={cn(
              "flex size-9 items-center justify-center rounded-full transition",
              canSend
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground",
            )}
            aria-label="ارسال"
          >
            {createInquiry.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
          </button>
        </header>

        <div className="shrink-0 border-b border-border/60 bg-muted/40 px-4 py-2.5 text-[13px] text-muted-foreground">
          به: <span className="font-semibold text-foreground">{businessName}</span>
        </div>

        {product ? (
          <div className="flex shrink-0 items-center gap-3 border-b border-border/60 px-4 py-3">
            <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
              {product.coverImageUrl ? (
                <Image
                  src={product.coverImageUrl}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center text-muted-foreground">
                  <ImageIcon className="size-5" />
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-foreground">{product.title}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">استعلام قیمت این محصول</p>
            </div>
          </div>
        ) : null}

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={7}
            className="min-h-[9rem] resize-none border-0 bg-transparent p-0 text-[14px] leading-7 shadow-none focus-visible:ring-0"
            placeholder="پیام خود را بنویسید..."
          />

          <div className="mt-4 flex items-end gap-3">
            <label className="block min-w-0 flex-1 space-y-1.5">
              <span className="text-[12px] font-medium text-foreground">مقدار موردنیاز</span>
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

            <div className="shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0] ?? null;
                  setAttachment(file);
                  event.target.value = "";
                }}
              />
              {attachmentPreview ? (
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  className="relative size-16 overflow-hidden rounded-xl border border-border"
                >
                  <Image
                    src={attachmentPreview}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-center text-[10px] text-white">
                    حذف
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex size-16 items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 text-muted-foreground transition hover:bg-muted/50"
                  aria-label="افزودن تصویر"
                >
                  <Plus className="size-6" strokeWidth={1.75} />
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 space-y-3 border-t border-border/60 pt-4">
            <label className="flex items-start gap-2.5 text-[12px] leading-6 text-muted-foreground">
              <input
                type="checkbox"
                checked={followSupplier}
                onChange={(event) => setFollowSupplier(event.target.checked)}
                className="mt-1 size-4 shrink-0 rounded border-border"
              />
              <span>این تأمین‌کننده را دنبال کن تا از محصولات و پیشنهادهای جدیدش باخبر شوم.</span>
            </label>
            <label className="flex items-start gap-2.5 text-[12px] leading-6 text-muted-foreground">
              <input
                type="checkbox"
                checked={shareContact}
                onChange={(event) => setShareContact(event.target.checked)}
                className="mt-1 size-4 shrink-0 rounded border-border"
              />
              <span>شماره تماس پروفایل من با این تأمین‌کننده به اشتراک گذاشته شود.</span>
            </label>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
