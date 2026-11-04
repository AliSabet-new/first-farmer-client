"use client";

import { Bookmark, ChevronRight, Share2 } from "lucide-react";

import { useNavigateBack } from "@/hooks/use-navigate-back";

import { useSavedItem } from "@/features/saved-items/api/use-saved-item.api";

type ArticleSaveButtonProps = {
  articleId: number;
  detailPath: string;
};

const ArticleSaveButton = ({ articleId, detailPath }: ArticleSaveButtonProps) => {
  const { isSaved, isPending, toggle } = useSavedItem("ARTICLE", articleId, detailPath);

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isPending}
      className="rounded-full border border-gray-200 p-2 transition hover:bg-gray-50 disabled:opacity-60"
      aria-label={isSaved ? "حذف از ذخیره‌ها" : "ذخیره"}
    >
      <Bookmark
        size={16}
        className={isSaved ? "fill-emerald-600 text-emerald-600" : "text-gray-700"}
      />
    </button>
  );
};

type ArticlePageHeaderProps = {
  title: string;
  onShare?: () => void;
  save?: {
    articleId: number;
    detailPath: string;
  };
};

export const ArticlePageHeader = ({ title, onShare, save }: ArticlePageHeaderProps) => {
  const goBack = useNavigateBack("/");
  const hasActions = Boolean(onShare || save);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur-sm">
      <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
        <button
          type="button"
          onClick={goBack}
          className="-mr-2 rounded-full p-2 transition hover:bg-gray-100 active:bg-gray-200"
          aria-label="بازگشت"
        >
          <ChevronRight size={24} className="text-gray-700" />
        </button>

        <h1 className="text-base font-semibold text-gray-800">{title}</h1>

        {hasActions ? (
          <div className="flex items-center gap-2">
            {save ? <ArticleSaveButton articleId={save.articleId} detailPath={save.detailPath} /> : null}
            {onShare ? (
              <button
                type="button"
                onClick={onShare}
                className="rounded-full border border-gray-200 p-2 transition hover:bg-gray-50"
                aria-label="اشتراک‌گذاری"
              >
                <Share2 size={16} />
              </button>
            ) : null}
          </div>
        ) : (
          <div className="w-10" />
        )}
      </div>
    </header>
  );
};
