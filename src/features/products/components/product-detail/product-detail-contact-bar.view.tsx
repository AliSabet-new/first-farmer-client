"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Drawer } from "vaul";
import { MessageCircle, MessageSquare, Phone, Smartphone } from "lucide-react";

import { useHasMounted } from "@/hooks/use-has-mounted";
import { getAuthToken } from "@/lib/auth-token";
import type { ProductDetail } from "@/features/products/api/product-detail.types";

type ProductDetailContactBarProps = {
  product: ProductDetail;
  drawerOpen: boolean;
  onDrawerOpenChange: (open: boolean) => void;
  detailPath?: string;
  sellerLabel?: string;
};

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("98")) return digits;
  if (digits.startsWith("0")) return `98${digits.slice(1)}`;
  return digits;
}

function buildContactLinks(phone: string) {
  const normalized = normalizePhone(phone);
  return {
    tel: `tel:+${normalized}`,
    sms: `sms:+${normalized}`,
    whatsapp: `https://wa.me/${normalized}`,
  };
}

const ContactDrawerOption = ({
  icon,
  title,
  subtitle,
  onClick,
  href,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  onClick?: () => void;
  href?: string;
}) => {
  const className =
    "flex w-full items-center gap-4 rounded-2xl border border-zinc-200 p-4 text-right transition-colors active:scale-[0.98] hover:border-emerald-200 hover:bg-emerald-50";

  const content = (
    <>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <span className="block font-semibold text-zinc-800">{title}</span>
        {subtitle ? (
          <span className="mt-0.5 block text-xs text-zinc-500">{subtitle}</span>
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
    <button type="button" onClick={onClick} className={className}>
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
}: ProductDetailContactBarProps) => {
  const [messageOpen, setMessageOpen] = useState(false);
  const hasMounted = useHasMounted();
  const token = hasMounted ? getAuthToken() : undefined;

  if (!product.phone) return null;

  const links = buildContactLinks(product.phone);
  const signInHref = `/auth/signin?backlink=${encodeURIComponent(detailPath ?? `/products/${product.id}`)}`;

  const openMessageModal = () => {
    onDrawerOpenChange(false);
    window.setTimeout(() => setMessageOpen(true), 200);
  };

  const handleCall = () => {
    onDrawerOpenChange(false);
    window.location.href = links.tel;
  };

  return (
    <>
      <Drawer.Root open={drawerOpen} onOpenChange={onDrawerOpenChange}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-[350] bg-black/50" />
          <Drawer.Content
            className="fixed inset-x-0 bottom-0 z-[360] mx-auto flex max-h-[85vh] max-w-md flex-col rounded-t-3xl bg-white outline-none"
            style={{ boxShadow: "0 -8px 32px rgba(0,0,0,0.2)" }}
          >
            <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-zinc-300" />
            <div className="p-6 pb-8 pt-2">
              <p className="mb-6 text-center text-sm text-zinc-500">نحوه ارتباط با {sellerLabel}</p>
              <div className="flex flex-col gap-2">
                {token ? (
                  <ContactDrawerOption
                    icon={<Phone className="h-6 w-6 text-emerald-600" />}
                    title={`تماس با ${sellerLabel}`}
                    subtitle="برقراری تماس تلفنی"
                    onClick={handleCall}
                  />
                ) : (
                  <Link
                    href={signInHref}
                    className="flex w-full items-center gap-4 rounded-2xl border border-zinc-200 p-4 text-right no-underline transition-colors active:scale-[0.98] hover:border-emerald-200 hover:bg-emerald-50"
                    onClick={() => onDrawerOpenChange(false)}
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                      <Phone className="h-6 w-6 text-emerald-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block font-semibold text-zinc-800">تماس با {sellerLabel}</span>
                      <span className="mt-0.5 block text-xs text-zinc-500">
                        ورود برای تماس
                      </span>
                    </div>
                  </Link>
                )}

                <ContactDrawerOption
                  icon={<MessageCircle className="h-6 w-6 text-emerald-600" />}
                  title="ارسال پیام"
                  subtitle="پیامک یا واتساپ"
                  onClick={openMessageModal}
                />
              </div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

      {messageOpen ? (
        <>
          <button
            type="button"
            aria-label="بستن"
            className="fixed inset-0 z-[370] bg-black/50 backdrop-blur-sm"
            onClick={() => setMessageOpen(false)}
          />
          <div
            className="fixed left-1/2 top-1/2 z-[380] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
          >
            <h3 className="mb-5 text-center font-bold text-zinc-800">ارسال پیام به {sellerLabel}</h3>
            <div className="flex flex-col gap-2">
              <ContactDrawerOption
                icon={<MessageSquare className="h-5 w-5 text-sky-600" />}
                title="پیامک (SMS)"
                href={links.sms}
                onClick={() => setMessageOpen(false)}
              />
              <ContactDrawerOption
                icon={<Smartphone className="h-5 w-5 text-green-600" />}
                title="واتساپ"
                href={links.whatsapp}
                onClick={() => setMessageOpen(false)}
              />
            </div>
            <button
              type="button"
              onClick={() => setMessageOpen(false)}
              className="mt-4 w-full rounded-xl py-2.5 text-sm font-medium text-zinc-500 transition-colors hover:bg-zinc-100"
            >
              انصراف
            </button>
          </div>
        </>
      ) : null}
    </>
  );
};
