export const ADS_LIST_PENDING_DETAIL_RESTORE_KEY = "ads-list-pending-detail-restore";

export interface ListScrollSessionConfig {
  listPath: string;
  alternateListPaths?: string[];
  pendingKey: string;
  scrollYKey: string;
  selectedIdKey: string;
  restoredKey: string;
  pagesKey: string;
  filterKeyKey: string;
  itemDataAttr: string;
  detailPathPattern: RegExp;
}

export const ADS_LIST_SCROLL: ListScrollSessionConfig = {
  listPath: "/ads",
  alternateListPaths: ["/ads/list"],
  pendingKey: ADS_LIST_PENDING_DETAIL_RESTORE_KEY,
  scrollYKey: "ads-list-scrollY",
  selectedIdKey: "ads-list-selectedId",
  restoredKey: "ads-list-scrollRestored",
  pagesKey: "ads-list-pages",
  filterKeyKey: "ads-list-filterKey",
  itemDataAttr: "data-ads-list-item",
  detailPathPattern: /^\/ads\/\d+(\/|$)/,
};

export const PRODUCTS_LIST_PENDING_DETAIL_RESTORE_KEY = "products-list-pending-detail-restore";

export const PRODUCTS_LIST_SCROLL: ListScrollSessionConfig = {
  listPath: "/products",
  alternateListPaths: ["/land/all"],
  pendingKey: PRODUCTS_LIST_PENDING_DETAIL_RESTORE_KEY,
  scrollYKey: "products-list-scrollY",
  selectedIdKey: "products-list-selectedId",
  restoredKey: "products-list-scrollRestored",
  pagesKey: "products-list-pages",
  filterKeyKey: "products-list-filterKey",
  itemDataAttr: "data-products-list-item",
  detailPathPattern: /^\/products\/\d+(\/|$)/,
};

export interface ListScrollSnapshot {
  scrollY: number;
  selectedId: string | null;
  pagesLoaded: number;
  filterKey: string;
}

export function shouldPreserveListScroll(config: ListScrollSessionConfig): boolean {
  if (typeof window === "undefined") return false;
  const pending = sessionStorage.getItem(config.pendingKey) === "1";
  const hasScrollData =
    Boolean(sessionStorage.getItem(config.scrollYKey)) ||
    Boolean(sessionStorage.getItem(config.selectedIdKey));
  return pending && hasScrollData;
}

export function clearListScrollSession(config: ListScrollSessionConfig) {
  sessionStorage.removeItem(config.scrollYKey);
  sessionStorage.removeItem(config.selectedIdKey);
  sessionStorage.removeItem(config.restoredKey);
  sessionStorage.removeItem(config.pendingKey);
  sessionStorage.removeItem(config.pagesKey);
  sessionStorage.removeItem(config.filterKeyKey);
  removeListPageFromUrl();
}

function removeListPageFromUrl() {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has("page")) return;
  url.searchParams.delete("page");
  const next = url.searchParams.toString();
  window.history.replaceState(null, "", next ? `${url.pathname}?${next}` : url.pathname);
}

export function syncListPageToUrl(page: number) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (page > 1) {
    url.searchParams.set("page", String(page));
  } else {
    url.searchParams.delete("page");
  }
  const next = url.searchParams.toString();
  window.history.replaceState(null, "", next ? `${url.pathname}?${next}` : url.pathname);
}

function readStoredPages(config: ListScrollSessionConfig): number {
  const raw = sessionStorage.getItem(config.pagesKey);
  const page = raw ? parseInt(raw, 10) : 1;
  return !isNaN(page) && page > 0 ? page : 1;
}

export function writeListScrollSnapshot(
  config: ListScrollSessionConfig,
  snapshot: Partial<ListScrollSnapshot> & {
    pending?: boolean;
    syncPageToUrl?: boolean;
  },
) {
  if (typeof window === "undefined") return;

  if (snapshot.pending) {
    sessionStorage.setItem(config.pendingKey, "1");
    sessionStorage.removeItem(config.restoredKey);
  }

  if (snapshot.scrollY != null) {
    sessionStorage.setItem(config.scrollYKey, String(snapshot.scrollY));
  }

  if (snapshot.selectedId != null) {
    sessionStorage.setItem(config.selectedIdKey, String(snapshot.selectedId));
  }

  if (snapshot.pagesLoaded != null && snapshot.pagesLoaded > 0) {
    sessionStorage.setItem(config.pagesKey, String(snapshot.pagesLoaded));
    if (snapshot.syncPageToUrl) {
      syncListPageToUrl(snapshot.pagesLoaded);
    }
  }

  if (snapshot.filterKey != null) {
    sessionStorage.setItem(config.filterKeyKey, snapshot.filterKey);
  }
}

export function saveListScrollBeforeDetail(
  config: ListScrollSessionConfig,
  id: string | number,
  extras?: { pagesLoaded?: number; filterKey?: string },
) {
  if (typeof window === "undefined") return;

  sessionStorage.removeItem(config.restoredKey);

  const listPaths = [config.listPath, ...(config.alternateListPaths ?? [])];
  if (listPaths.includes(window.location.pathname)) {
    writeListScrollSnapshot(config, {
      pending: true,
      scrollY: window.scrollY || document.documentElement.scrollTop || 0,
      selectedId: String(id),
      pagesLoaded: extras?.pagesLoaded ?? getListScrollPages(config.listPath) ?? readStoredPages(config),
      filterKey: extras?.filterKey ?? sessionStorage.getItem(config.filterKeyKey) ?? "",
      syncPageToUrl: true,
    });
    return;
  }

  clearListScrollSession(config);
}

export function resetListScrollForFilterChange(config: ListScrollSessionConfig) {
  clearListScrollSession(config);
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

const pagesByListPath = new Map<string, number>();

export function setListScrollPages(listPath: string, pagesLoaded: number) {
  if (pagesLoaded > 0) {
    pagesByListPath.set(listPath, pagesLoaded);
  }
}

export function getListScrollPages(listPath: string): number {
  return pagesByListPath.get(listPath) ?? 1;
}
