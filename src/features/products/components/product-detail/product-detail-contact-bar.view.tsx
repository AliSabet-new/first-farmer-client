"use client";

import { useRouter } from "next/navigation";
import { Loader2, MessagesSquare, Phone } from "lucide-react";

import { useProfile } from "@/features/profile/api/use-profile.api";
import { useStartConversation } from "@/features/chat/api/use-chat-actions.api";
import type { ProductDetail } from "@/features/products/api/product-detail.types";

type ContactContextType = "OWNER_PRODUCT" | "CLASSIFIED";

type ProductDetailContactBarProps = {
  product: ProductDetail;
  detailPath?: string;
  contextType?: ContactContextType;
};

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("98")) return digits;
  if (digits.startsWith("0")) return `98${digits.slice(1)}`;
  return digits;
}

export const ProductDetailContactBar = ({
  product,
  detailPath,
  contextType = "OWNER_PRODUCT",
}: ProductDetailContactBarProps) => {
  const router = useRouter();
  const { data: profile } = useProfile();
  const { startContext } = useStartConversation();

  const isAuthenticated = Boolean(profile?.id);
  const sellerUserId = product.sellerUserId;
  const isOwnListing = Boolean(profile?.id && sellerUserId && profile.id === sellerUserId);
  const canChat = Boolean(sellerUserId) && !isOwnListing;
  const canCall = Boolean(product.phone) && product.sellerResponseStatus !== "BUSY" && !isOwnListing;

  if (!sellerUserId && !product.phone) return null;

  const fallbackPath = detailPath ?? `/${contextType === "CLASSIFIED" ? "ads" : "products"}/${product.id}`;
  const signInHref = `/auth/signin?backlink=${encodeURIComponent(fallbackPath)}`;

  const handleStartChat = () => {
    if (!sellerUserId) return;
    startContext.mutate(
      { targetUserId: sellerUserId, contextType, contextId: product.id },
      {
        onSuccess: (detail) => {
          router.push(`/chats/${detail.publicId}`);
        },
      },
    );
  };

  const handleCall = () => {
    if (!product.phone) return;
    window.location.href = `tel:+${normalizePhone(product.phone)}`;
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-[140] bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(15,23,42,0.08)] backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-md items-center gap-2">
        <button
          type="button"
          disabled={!canCall}
          onClick={handleCall}
          className="flex h-[52px] w-[65%] items-center justify-center gap-2 rounded-xl bg-primary text-[15px] font-bold text-white shadow-md transition-all hover:shadow-lg active:brightness-95 disabled:opacity-50"
        >
          <Phone className="size-[22px] fill-white" />
          تماس
        </button>
        <button
          type="button"
          disabled={isOwnListing || !canChat || startContext.isPending}
          onClick={() => {
            if (!isAuthenticated) {
              router.push(signInHref);
              return;
            }
            handleStartChat();
          }}
          className="flex h-[52px] w-[35%] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#f2f3ff] text-[13px] font-semibold text-[#131b2e] shadow-sm transition-colors active:bg-[#e2e7ff] disabled:opacity-50"
        >
          {startContext.isPending ? (
            <Loader2 className="size-5 animate-spin text-[#146433]" />
          ) : (
            <MessagesSquare className="size-5 text-[#146433]" />
          )}
          چت و پیام
        </button>
      </div>
    </div>
  );
};
