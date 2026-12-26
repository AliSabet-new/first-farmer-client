const SCROLL_PREFIX = "blog-feed-scroll:";
const PENDING_KEY = "blog-feed-restore-pending";

export const blogFeedViewKey = (
  tagSlug: string | null | undefined,
  search: string | null | undefined,
) => {
  const query = search?.trim() ?? "";
  if (query) return `search:${query}`;
  const tag = tagSlug?.trim() ?? "";
  if (tag) return `tag:${tag}`;
  return "magazine";
};

const canUseStorage = () => typeof window !== "undefined";

export const saveBlogFeedScroll = (
  viewKey: string,
  scrollY = typeof window === "undefined"
    ? 0
    : window.scrollY || document.documentElement.scrollTop || 0,
) => {
  if (!canUseStorage() || !viewKey) return;
  sessionStorage.setItem(
    `${SCROLL_PREFIX}${viewKey}`,
    String(Math.max(0, Math.round(scrollY))),
  );
};

export const readBlogFeedScroll = (viewKey: string): number | null => {
  if (!canUseStorage() || !viewKey) return null;
  const raw = sessionStorage.getItem(`${SCROLL_PREFIX}${viewKey}`);
  if (raw == null) return null;
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value >= 0 ? value : null;
};

export const requestBlogFeedScrollRestore = (viewKey: string) => {
  if (!canUseStorage() || !viewKey) return;
  sessionStorage.setItem(PENDING_KEY, viewKey);
};

export const markBlogFeedScrollRestore = (viewKey: string) => {
  saveBlogFeedScroll(viewKey);
  requestBlogFeedScrollRestore(viewKey);
};

export const shouldRestoreBlogFeedScroll = (viewKey: string) => {
  if (!canUseStorage() || !viewKey) return false;
  return (
    sessionStorage.getItem(PENDING_KEY) === viewKey &&
    readBlogFeedScroll(viewKey) != null
  );
};

export const clearBlogFeedScrollPending = () => {
  if (!canUseStorage()) return;
  sessionStorage.removeItem(PENDING_KEY);
};
