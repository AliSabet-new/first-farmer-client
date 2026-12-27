"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Play } from "lucide-react";

import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { Z_INDEX } from "@/constants";
import { cn } from "@/lib/utils";
import {
  blogPostDetailPath,
  formatBlogDurationMinutes,
} from "@/features/blog/api/blog.utils";
import type {
  BlogPodcastGroupSummary,
  BlogPostItem,
} from "@/features/blog/api/blog.types";
import { useBlogFeed } from "@/features/blog/api/use-blog-feed.api";
import { useBlogPodcastGroups } from "@/features/blog/api/use-blog-podcast-groups.api";
import { BlogCover } from "@/features/blog/components/blog-cover.view";
import { BlogMagazineHeader } from "@/features/blog/components/blog-magazine-header.view";
import {
  BlogPostAudienceAction,
  BlogPostSaveButton,
} from "@/features/blog/components/blog-post-engagement.view";
import { BlogSearchHeader } from "@/features/blog/components/blog-search-header.view";
import { BlogSectionHeading } from "@/features/blog/components/blog-section-heading.view";
import {
  blogFeedViewKey,
  saveBlogFeedScroll,
  shouldRestoreBlogFeedScroll,
} from "@/features/blog/blog-scroll-session";
import { useBlogScrollRestore } from "@/features/blog/hooks/use-blog-scroll-restore";

type BlogPodcastPageViewProps = {
  slug: string;
  onBack: () => void;
};

const toFaDigits = (value: number) =>
  new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(value);

const episodeDuration = (post: BlogPostItem) =>
  formatBlogDurationMinutes(post.durationSeconds, post.readingTimeMinutes);

const SeriesCard = ({
  group,
  selected,
  onSelect,
}: {
  group: BlogPodcastGroupSummary;
  selected: boolean;
  onSelect: (id: number) => void;
}) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(group.id)}
      aria-pressed={selected}
      className={cn(
        "flex flex-col gap-2 rounded-[16px] border bg-card p-3 text-right transition-colors",
        selected ? "border-primary" : "border-border/70",
      )}
    >
      <div className="relative h-24 overflow-hidden rounded-[6px] bg-muted">
        <BlogCover src={group.coverImageUrl} sizes="50vw" />
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-[12px] font-medium tabular-nums text-secondary">
          {toFaDigits(group.episodeCount || 0)} قسمت
        </span>
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-[22px] text-foreground">
          {group.title}
        </h3>
      </div>
    </button>
  );
};

const EpisodeRow = ({
  post,
  featured = false,
}: {
  post: BlogPostItem;
  featured?: boolean;
}) => {
  const duration = episodeDuration(post);
  const topic =
    post.tags.find((tag) => !/podcast|پادکست/i.test(`${tag.slug} ${tag.name}`))
      ?.name ?? (post.episodeNumber ? `قسمت ${toFaDigits(post.episodeNumber)}` : "پادکست");

  return (
    <article
      className={cn(
        "rounded-[16px] border p-3",
        featured ? "border-primary bg-muted/60" : "border-border/70 bg-card",
      )}
    >
      <div className="flex items-center gap-2">
        <Link
          href={blogPostDetailPath(post.id)}
          className="flex min-w-0 flex-1 flex-col gap-1"
        >
          <span className="text-[12px] font-medium text-secondary">
            {[topic, duration].filter(Boolean).join(" • ")}
          </span>
          <h3 className="line-clamp-2 text-[15px] font-semibold leading-[22px] text-foreground">
            {post.title}
          </h3>
        </Link>
        <div className="flex h-6 shrink-0 items-center gap-0.5 self-end">
          <BlogPostAudienceAction
            postId={post.id}
            title={post.title}
            viewCount={post.viewCount}
          />
          <BlogPostSaveButton postId={post.id} />
        </div>
        <Link
          href={blogPostDetailPath(post.id)}
          className="relative size-14 shrink-0 overflow-hidden rounded-[6px] bg-muted"
        >
          <BlogCover src={post.coverImageUrl} sizes="56px" />
        </Link>
        <Link
          href={blogPostDetailPath(post.id)}
          aria-label={`پخش ${post.title}`}
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full",
            featured ? "bg-primary text-primary-foreground" : "bg-muted text-primary",
          )}
        >
          <Play className={cn("ms-0.5 size-5", featured ? "fill-white" : "fill-primary")} />
        </Link>
      </div>
    </article>
  );
};

export const BlogPodcastPageView = ({
  slug,
  onBack,
}: BlogPodcastPageViewProps) => {
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState(52);
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");

  const handleBack = useCallback(() => {
    saveBlogFeedScroll(blogFeedViewKey(slug, null));
    onBack();
  }, [onBack, slug]);

  const { groups, isInitialLoading: groupsLoading } = useBlogPodcastGroups();
  const {
    items,
    isInitialLoading,
    isEmpty,
    isError,
    canLoadMore,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
  } = useBlogFeed({ tag: slug });

  const viewKey = blogFeedViewKey(slug, null);

  useBlogScrollRestore({
    viewKey,
    ready: !isInitialLoading && !groupsLoading,
    hasNextPage: Boolean(hasNextPage),
    fetchNextPage,
    isFetchingNextPage,
  });

  const groupById = useMemo(() => {
    const map = new Map<number, BlogPodcastGroupSummary>();
    for (const group of groups) map.set(group.id, group);
    return map;
  }, [groups]);

  const query = searchInput.trim();
  const searchedItems = useMemo(() => {
    if (!query) return items;
    return items.filter((post) => post.title.includes(query));
  }, [items, query]);

  const visibleEpisodes = useMemo(() => {
    if (selectedGroupId == null) return searchedItems;
    return searchedItems.filter((post) => post.podcastGroupId === selectedGroupId);
  }, [searchedItems, selectedGroupId]);

  const groupedSections = useMemo(() => {
    if (selectedGroupId != null || query) {
      return [
        {
          id: selectedGroupId ?? 0,
          title:
            (selectedGroupId != null
              ? groupById.get(selectedGroupId)?.title
              : null) ?? "قسمت‌های اخیر",
          posts: visibleEpisodes,
        },
      ];
    }

    const sections = groups
      .map((group) => ({
        id: group.id,
        title: group.title,
        posts: items.filter((post) => post.podcastGroupId === group.id),
      }))
      .filter((section) => section.posts.length > 0);

    const ungrouped = items.filter(
      (post) => !post.podcastGroupId || !groupById.has(post.podcastGroupId),
    );
    if (ungrouped.length > 0) {
      sections.push({ id: 0, title: "قسمت‌های اخیر", posts: ungrouped });
    }
    return sections;
  }, [groupById, groups, items, query, selectedGroupId, visibleEpisodes]);

  const episodeCount = items.length;
  const programCount = groups.length;
  const countLabel = [
    programCount > 0 ? `${toFaDigits(programCount)} برنامه` : null,
    episodeCount > 0 ? `${toFaDigits(episodeCount)} قسمت` : null,
  ]
    .filter(Boolean)
    .join(" • ");

  const handleToggleSearch = useCallback(() => {
    setSearchOpen((open) => {
      if (open) {
        setSearchInput("");
        return false;
      }
      return true;
    });
  }, []);

  useEffect(() => {
    if (shouldRestoreBlogFeedScroll(viewKey)) return;
    window.scrollTo(0, 0);
  }, [slug, viewKey]);

  useEffect(() => {
    const element = headerRef.current;
    if (!element) return;
    const measure = () => setHeaderHeight(element.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [searchOpen]);

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !canLoadMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void fetchNextPage();
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  const loading = isInitialLoading || groupsLoading;

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-clip bg-muted pb-28" dir="rtl">
      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 mx-auto w-full max-w-md border-b border-border bg-background"
        style={{ zIndex: Z_INDEX.appHeader }}
      >
        <BlogMagazineHeader
          title="مجله اول کشاورز"
          searchOpen={searchOpen}
          onToggleSearch={handleToggleSearch}
          onBack={handleBack}
        />
        {searchOpen ? (
          <BlogSearchHeader
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={() => undefined}
            onClear={() => setSearchInput("")}
            autoFocus
            placeholder="جستجوی برنامه یا قسمت"
          />
        ) : null}
      </header>

      <div style={{ paddingTop: headerHeight }}>
        <section className="flex flex-col gap-6 px-4 pb-4 pt-4">
          {isError ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              خطا در بارگذاری پادکست‌ها
            </p>
          ) : loading ? (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="h-[168px] animate-pulse rounded-[16px] bg-card" />
                <div className="h-[168px] animate-pulse rounded-[16px] bg-card" />
              </div>
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-[80px] animate-pulse rounded-[16px] bg-card" />
              ))}
            </div>
          ) : isEmpty ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <p className="text-sm text-muted-foreground">هنوز پادکستی منتشر نشده است.</p>
              <button
                type="button"
                onClick={handleBack}
                className="mt-4 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
              >
                بازگشت
              </button>
            </div>
          ) : (
            <>
              {!query ? (
                <BlogSectionHeading
                  title="پادکست‌های کشاورزی"
                  accent="secondary"
                  meta={countLabel || undefined}
                />
              ) : null}

              {groups.length > 0 && !query ? (
                <div className="flex flex-col gap-3">
                  <BlogSectionHeading
                    title="برنامه‌های رادیویی"
                    actionLabel="مشاهده همه"
                    onAction={() => setSelectedGroupId(null)}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    {groups.map((group) => (
                      <SeriesCard
                        key={group.id}
                        group={group}
                        selected={selectedGroupId === group.id}
                        onSelect={(id) =>
                          setSelectedGroupId((current) => (current === id ? null : id))
                        }
                      />
                    ))}
                  </div>
                </div>
              ) : null}

              {groupedSections.map((section, sectionIndex) => (
                <div key={`${section.id}-${section.title}`} className="flex flex-col gap-3">
                  <BlogSectionHeading
                    title={section.title}
                    accent={sectionIndex % 2 === 0 ? "secondary" : "primary"}
                    meta={`${toFaDigits(section.posts.length)} قسمت`}
                  />
                  {section.posts.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      قسمتی پیدا نشد.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {section.posts.map((post, index) => (
                        <EpisodeRow
                          key={post.id}
                          post={post}
                          featured={index === 0 && sectionIndex === 0}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {canLoadMore && selectedGroupId == null && !query ? (
                <div
                  ref={loadMoreRef}
                  className="flex justify-center py-3 text-muted-foreground"
                >
                  {isFetchingNextPage ? <Loader2 className="size-4 animate-spin" /> : null}
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>

      <MobileTabBarWithSuspense reserveSpace={false} />
    </div>
  );
};
