"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, ChevronRight, Newspaper, Package, ShoppingBag } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ProductListCard } from "@/features/products/components/product-list-card";
import { AdGridCard } from "@/features/ads/components/ad-grid-card";
import { ArticleListCard } from "@/features/articles/components/article-list-card.view";
import {
  useSavedAds,
  useSavedArticles,
  useSavedProducts,
} from "@/features/profile/bookmarks/api/use-saved-listings.api";

type BookmarkTab = "products" | "ads" | "articles";

export const BookmarksPageView = () => {
  const router = useRouter();
  const [tab, setTab] = useState<BookmarkTab>("products");

  const products = useSavedProducts();
  const ads = useSavedAds();
  const articles = useSavedArticles();

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-x-hidden bg-muted/30 pb-28" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => router.push("/profile")}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronRight className="size-5" />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-center text-sm font-semibold text-foreground">
            علاقه‌مندی‌ها
          </h1>
          <div className="size-9 shrink-0" aria-hidden />
        </div>

        <div className="flex gap-1 px-3 pb-2">
          <TabButton
            active={tab === "products"}
            icon={<Package className="size-4" />}
            label="محصولات"
            onClick={() => setTab("products")}
          />
          <TabButton
            active={tab === "ads"}
            icon={<ShoppingBag className="size-4" />}
            label="آگهی‌ها"
            onClick={() => setTab("ads")}
          />
          <TabButton
            active={tab === "articles"}
            icon={<Newspaper className="size-4" />}
            label="مقالات"
            onClick={() => setTab("articles")}
          />
        </div>
      </header>

      <main className="min-w-0 px-3 py-3">
        {tab === "products" ? (
          <ProductsPanel {...products} onBrowse={() => router.push("/products")} />
        ) : tab === "ads" ? (
          <AdsPanel {...ads} onBrowse={() => router.push("/ads")} />
        ) : (
          <ArticlesPanel {...articles} onBrowse={() => router.push("/blog")} />
        )}
      </main>

      <MobileTabBarWithSuspense />
    </div>
  );
};

const TabButton = ({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-medium transition",
      active ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted/60 text-muted-foreground hover:bg-muted",
    )}
  >
    {icon}
    {label}
  </button>
);

type ProductsPanelProps = ReturnType<typeof useSavedProducts> & { onBrowse: () => void };

const ProductsPanel = ({ items, isInitialLoading, isEmpty, canLoadMore, fetchNextPage, isFetchingNextPage, onBrowse }: ProductsPanelProps) => {
  if (isInitialLoading) return <ListSkeleton variant="list" />;

  if (isEmpty) {
    return (
      <BookmarksEmpty
        title="هنوز محصولی ذخیره نکرده‌اید"
        description="محصولاتی که می‌پسندید را ذخیره کنید تا بعداً به‌راحتی پیدایشان کنید."
        actionLabel="مشاهده محصولات"
        onAction={onBrowse}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex w-full flex-col gap-[2px] overflow-hidden rounded-2xl bg-white">
        {items.map((item) => (
          <ProductListCard key={item.id} item={item} />
        ))}
      </div>
      {canLoadMore ? (
        <Button
          type="button"
          variant="outline"
          className="w-full rounded-2xl"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          {isFetchingNextPage ? "در حال بارگذاری..." : "نمایش بیشتر"}
        </Button>
      ) : null}
    </div>
  );
};

type AdsPanelProps = ReturnType<typeof useSavedAds> & { onBrowse: () => void };

const AdsPanel = ({ items, isInitialLoading, isEmpty, canLoadMore, fetchNextPage, isFetchingNextPage, onBrowse }: AdsPanelProps) => {
  if (isInitialLoading) return <ListSkeleton variant="grid" />;

  if (isEmpty) {
    return (
      <BookmarksEmpty
        title="هنوز آگهی‌ای ذخیره نکرده‌اید"
        description="آگهی‌های موردعلاقه‌تان را ذخیره کنید تا همیشه در دسترس باشند."
        actionLabel="مشاهده آگهی‌ها"
        onAction={onBrowse}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1.5">
        {items.map((item) => (
          <AdGridCard key={item.id} item={item} />
        ))}
      </div>
      {canLoadMore ? (
        <Button
          type="button"
          variant="outline"
          className="w-full rounded-2xl"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          {isFetchingNextPage ? "در حال بارگذاری..." : "نمایش بیشتر"}
        </Button>
      ) : null}
    </div>
  );
};

type ArticlesPanelProps = ReturnType<typeof useSavedArticles> & { onBrowse: () => void };

const ArticlesPanel = ({
  items,
  isInitialLoading,
  isEmpty,
  canLoadMore,
  fetchNextPage,
  isFetchingNextPage,
  onBrowse,
}: ArticlesPanelProps) => {
  if (isInitialLoading) return <ListSkeleton variant="list" />;

  if (isEmpty) {
    return (
      <BookmarksEmpty
        title="هنوز مقاله‌ای ذخیره نکرده‌اید"
        description="مقالات مفید را ذخیره کنید تا بعداً دوباره بخوانید."
        actionLabel="مشاهده مقالات"
        onAction={onBrowse}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex w-full flex-col gap-[2px] overflow-hidden rounded-2xl bg-white">
        {items.map((item) => (
          <ArticleListCard key={item.id} item={item} />
        ))}
      </div>
      {canLoadMore ? (
        <Button
          type="button"
          variant="outline"
          className="w-full rounded-2xl"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          {isFetchingNextPage ? "در حال بارگذاری..." : "نمایش بیشتر"}
        </Button>
      ) : null}
    </div>
  );
};

const BookmarksEmpty = ({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}) => (
  <section className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
    <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
      <Bookmark className="size-7" strokeWidth={1.5} />
    </span>
    <h2 className="text-base font-bold text-foreground">{title}</h2>
    <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-muted-foreground">{description}</p>
    <Button type="button" className="mt-5 rounded-2xl px-6" onClick={onAction}>
      {actionLabel}
    </Button>
  </section>
);

const ListSkeleton = ({ variant }: { variant: "list" | "grid" }) => {
  if (variant === "grid") {
    return (
      <div className="grid grid-cols-2 gap-1.5">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="aspect-[4/5] w-full rounded-md" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-[2px] overflow-hidden rounded-2xl bg-white">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex items-start gap-2.5 p-3">
          <div className="flex-1 space-y-2 py-1">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="size-[110px] shrink-0 rounded-md" />
        </div>
      ))}
    </div>
  );
};
