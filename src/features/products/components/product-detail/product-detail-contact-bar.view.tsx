"use client";

import { useRouter } from "next/navigation";
import { type ReactNode } from "react";
import { Drawer } from "vaul";
import { Loader2, LogIn, MessagesSquare, Phone } from "lucide-react";

import { cn } from "@/lib/utils";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { useStartConversation } from "@/features/chat/api/use-chat-actions.api";
import type { ProductDetail } from "@/features/products/api/product-detail.types";

type ContactContextType = "OWNER_PRODUCT" | "CLASSIFIED";

type ProductDetailContactBarProps = {
  product: ProductDetail;
  drawerOpen: boolean;
  onDrawerOpenChange: (open: boolean) => void;
  detailPath?: string;
  sellerLabel?: string;
  contextType?: ContactContextType;
};

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("98")) return digits;
  if (digits.startsWith("0")) return `98${digits.slice(1)}`;
  return digits;
}

function displayPhone(phone: string) {
  return phone.replace(/(\d{4})(\d{3})(\d{4})/, "$1 $2 $3");
}

const ContactOption = ({
  icon,
  title,
  subtitle,
  subtitleDir,
  onClick,
  href,
  tone = "default",
  loading,
  disabled,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  subtitleDir?: "ltr" | "rtl";
  onClick?: () => void;
  href?: string;
  tone?: "default" | "primary";
  loading?: boolean;
  disabled?: boolean;
}) => {
  const className = cn(
    "flex w-full items-center gap-4 rounded-2xl border p-4 text-right no-underline transition active:scale-[0.98]",
    tone === "primary"
      ? "border-primary/30 bg-primary/5 hover:border-primary/50 hover:bg-primary/10"
      : "border-border bg-card hover:border-primary/30 hover:bg-muted/50",
    disabled && "pointer-events-none opacity-50",
  );

  const content = (
    <>
      <div
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-full",
          tone === "primary" ? "bg-primary/15 text-primary" : "bg-muted text-foreground",
        )}
      >
        {loading ? <Loader2 className="size-6 animate-spin" /> : icon}
      </div>
      <div className="min-w-0 flex-1">
        <span className="block font-semibold text-foreground">{title}</span>
        {subtitle ? (
          <span
            className="mt-0.5 block text-xs text-muted-foreground tabular-nums"
            dir={subtitleDir}
          >
            {subtitle}
          </span>
        ) : null}
      </div>
    </>
  );

  if (href) {
    return (
      <a href={href} className={className} onClick={onClick}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} disabled={disabled || loading} className={className}>
      {content}
    </button>
  );
};

export const ProductDetailContactBar = ({
  product,
  drawerOpen,
  onDrawerOpenChange,
  detailPath,
  sellerLabel = "فروشنده",
  contextType = "OWNER_PRODUCT",
}: ProductDetailContactBarProps) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const { startContext } = useStartConversation();

  const isAuthenticated = Boolean(profile?.id);
  const sellerUserId = product.sellerUserId;
  const isBusy = product.sellerResponseStatus === "BUSY";
  const isOwnListing = Boolean(profile?.id && sellerUserId && profile.id === sellerUserId);
  const canChat = Boolean(sellerUserId) && !isOwnListing;
  const canCall = Boolean(product.phone) && !isBusy;

  if (!sellerUserId && !product.phone) return null;

  const fallbackPath = detailPath ?? `/${contextType === "CLASSIFIED" ? "ads" : "products"}/${product.id}`;
  const signInHref = `/auth/signin?backlink=${encodeURIComponent(fallbackPath)}`;

  const handleStartChat = () => {
    if (!sellerUserId) return;
    startContext.mutate(
      { targetUserId: sellerUserId, contextType, contextId: product.id },
      {
        onSuccess: (detail) => {
          onDrawerOpenChange(false);
          router.push(`/chats/${detail.publicId}`);
        },
      },
    );
  };

  const handleCall = () => {
    if (!product.phone) return;
    onDrawerOpenChange(false);
    window.location.href = `tel:+${normalizePhone(product.phone)}`;
  };

  return (
    <Drawer.Root open={drawerOpen} onOpenChange={onDrawerOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-[350] bg-black/50 backdrop-blur-[2px]" />
        <Drawer.Content
          className="fixed inset-x-0 bottom-0 z-[360] mx-auto flex max-h-[85vh] max-w-md flex-col rounded-t-3xl border-t border-border bg-background outline-none scrollbar-none"
          style={{ boxShadow: "0 -12px 40px rgba(0,0,0,0.18)" }}
        >
          <div className="mx-auto mt-3 h-1.5 w-11 shrink-0 rounded-full bg-border" />

          <div className="px-5 pb-8 pt-4" dir="rtl">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-foreground">ارتباط با {sellerLabel}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">راه ارتباطی خود را انتخاب کنید</p>
              </div>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
                  isBusy ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700",
                )}
              >
                <span className={cn("size-1.5 rounded-full", isBusy ? "bg-amber-500" : "bg-emerald-500")} />
                {isBusy ? "مشغول" : "پاسخگو"}
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {!isAuthenticated ? (
                <ContactOption
                  icon={<LogIn className="size-6" />}
                  title="ورود به حساب کاربری"
                  subtitle="برای گفتگو یا تماس، ابتدا وارد شوید"
                  tone="primary"
                  href={signInHref}
                  onClick={() => onDrawerOpenChange(false)}
                />
              ) : isOwnListing ? (
                <div className="rounded-2xl border border-dashed border-border bg-muted/40 p-4 text-center text-sm text-muted-foreground">
                  این {sellerLabel === "آگهی‌دهنده" ? "آگهی" : "محصول"} متعلق به شماست.
                </div>
              ) : (
                <>
                  {canCall ? (
                    <ContactOption
                      icon={<Phone className="size-6" />}
                      title={`تماس با ${sellerLabel}`}
                      subtitle={displayPhone(product.phone!)}
                      subtitleDir="ltr"
                      tone="primary"
                      onClick={handleCall}
                    />
                  ) : null}

                  {canChat ? (
                    <ContactOption
                      icon={<MessagesSquare className="size-6" />}
                      title="گفتگو در پیام‌رسان"
                      subtitle="ارسال پیام و تصویر به‌صورت آنی داخل برنامه"
                      loading={startContext.isPending}
                      onClick={handleStartChat}
                    />
                  ) : null}

                  {isBusy ? (
                    <p className="mt-1 rounded-xl bg-amber-50 px-3 py-2.5 text-center text-xs leading-6 text-amber-700">
                      این {sellerLabel} در حال حاضر مشغول است و فقط از طریق گفتگوی درون‌برنامه پاسخ می‌دهد.
                    </p>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
