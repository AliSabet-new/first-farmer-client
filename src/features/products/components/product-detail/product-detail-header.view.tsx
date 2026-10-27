"use client";

import { ChevronRight, Heart, Share2, User } from "lucide-react";

import { useNavigateBack } from "@/hooks/use-navigate-back";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";
import { toast } from "sonner";

import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";
import type { SaveEntityType } from "@/features/saved-items/api/saved-items.types";

type ListingDetailSaveButtonProps = {
  entityType: SaveEntityType;
  entityId: number;
  detailPath: string;
};

const ListingDetailSaveButton = ({
  entityType,
  entityId,
  detailPath,
}: ListingDetailSaveButtonProps) => {
  const { isSaved, isPending, toggle } = useSavedItem(entityType, entityId, detailPath);

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isPending}
      className="rounded-full border border-gray-200 p-2 transition active:bg-gray-50 disabled:opacity-60"
      aria-label={isSaved ? "حذف از ذخیره‌ها" : "ذخیره"}
    >
      <Heart size={18} className={isSaved ? "fill-red-500 text-red-500" : "text-gray-700"} />
    </button>
  );
};

type ProductDetailHeaderProps = {
  title: string;
  onShare?: () => void;
  save?: {
    entityType: SaveEntityType;
    entityId: number;
    detailPath: string;
  };
};

export const ProductDetailHeader = ({ title, onShare, save }: ProductDetailHeaderProps) => {
  const goBack = useNavigateBack("/products");

  const handleShare = async () => {
    if (onShare) {
      onShare();
      return;
    }

    const url = window.location.href.split("?")[0];

    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      toast.success("لینک کپی شد");
    } catch {
      // cancelled
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 mx-auto w-full max-w-md bg-white p-2 shadow-sm">
      <div className="flex flex-row-reverse items-center justify-between">
        <div className="flex flex-row-reverse items-center gap-2">
          <button
            type="button"
            onClick={() => navigateToProtectedRoute("/profile")}
            className="flex size-8 items-center justify-center rounded-full bg-primary text-white"
            aria-label="پروفایل"
          >
            <User className="size-4" />
          </button>

          {save ? (
            <ListingDetailSaveButton
              entityType={save.entityType}
              entityId={save.entityId}
              detailPath={save.detailPath}
            />
          ) : null}

          <button
            type="button"
            onClick={handleShare}
            className="rounded-full border border-gray-200 p-2 transition active:bg-gray-50"
            aria-label="اشتراک‌گذاری"
          >
            <Share2 size={18} />
          </button>
        </div>

        <button
          type="button"
          onClick={goBack}
          className="rounded-full p-1 transition active:bg-gray-50"
          aria-label="بازگشت"
        >
          <ChevronRight size={25} />
        </button>
      </div>
    </header>
  );
};
