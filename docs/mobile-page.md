# `/mobile` — cached home for the mobile app

Route: [`/mobile`](../src/app/mobile/page.tsx)  
Scope: a **home-identical** landing page whose payloads live in **IndexedDB**. The cache is infinite: records are never expired or deleted. A key is overwritten only when a later successful fetch delivers new data.

`/` stays the public SSR home. `/mobile` is the durable client home for the native/mobile shell.

---

## Goals

1. Look and behave like `/` (header search, landing sections, bottom tabs).
2. Persist every successful `landing` React Query payload in IndexedDB.
3. On later visits, paint from cache first, then refetch in the background.
4. Keep showing the last good cache if the network fails or the device is offline.
5. Never clean the store on a timer, logout, or failed request.

---

## How a visit works

```
Open /mobile
    │
    ├─ Header + tab bar (same chrome as /)
    ├─ Client-only mount (no SSR of landing HTML)
    ├─ Skeleton until IndexedDB restore finishes
    ├─ Seed React Query from IndexedDB (if any)
    ├─ Render landing sections from cache
    └─ Refetch landing queries
           ├─ success → UI updates + IndexedDB key overwritten
           └─ failure → UI and IndexedDB stay on last good data
```

First visit with an empty store: sections load from the network like a normal client home, then successful responses are written to IndexedDB.

Later visits: cached banners, products, suppliers, below-fold rails, counts, and other `landing` queries appear immediately. Fresh data replaces a key only after that query succeeds.

---

## Cache rules

| Rule | Behavior |
|---|---|
| Storage | IndexedDB database `avalkeshavarz-landing-cache`, object store `queries` |
| Key | JSON of the React Query key, e.g. `["landing","banners"]` |
| Lifetime | Infinite — no TTL, no `clear()`, no delete API |
| Write | Only when `queryKey[0] === "landing"` and status is `success` |
| Replace | `put` overwrites the same key when new data arrives |
| Failed fetch | Previous record is left untouched |
| Failed write | Quota / private mode: previous record is kept |
| Restore | All stored `landing` keys are loaded into React Query with `updatedAt: 0` so they are treated as stale |
| Memory | On `/mobile`, landing queries use `gcTime: Infinity` and `refetchOnMount: "always"` |

`savedAt` is recorded for debugging. It is **not** used to expire entries.

---

## Page composition

Same landing stack as home, but fully client-driven so IndexedDB can seed React Query before content paint:

1. Bootstrap effects (referral + app-shell hint)
2. Landing popup
3. Stories / top
4. Banners
5. Services grid
6. Owner products
7. Newest suppliers
8. Knowledge tiles
9. Below-fold rail (prices, ads, news, events, hot searches)

Chrome:

- `AppHeader` with `leadingType="search"` and home floating support
- `MobileTabBar` — خانه stays active on `/mobile`
- `/mobile` is treated as a home-like path (`isHomeLikePath`) for support FAB and deferred realtime

SEO: `noIndex`. `robots.ts` disallows `/mobile`.

---

## Landing query keys persisted

Any successful query whose key starts with `"landing"` is stored, including:

- `banners`
- `video-stories`
- `newest-suppliers`
- `popups`
- `services`
- `media`
- `below-fold`
- `owner-products`
- `market-prices`
- `ads`
- `news`
- `events`
- `hot-searches`
- `special-sales`
- `counts`
- `today-product-count`

Image bytes are not stored. Cached JSON keeps image URLs; the browser/HTTP cache still serves the files.

---

## Files

| File | Role |
|---|---|
| [`src/app/mobile/page.tsx`](../src/app/mobile/page.tsx) | Route shell: header, cached body, tab bar |
| [`src/features/home/components/mobile-home-client.view.tsx`](../src/features/home/components/mobile-home-client.view.tsx) | Client-only dynamic import (`ssr: false`) so IndexedDB restore does not fight SSR HTML |
| [`src/features/home/components/mobile-home-cached.view.tsx`](../src/features/home/components/mobile-home-cached.view.tsx) | Wraps landing content in the IndexedDB provider |
| [`src/features/home/landing-idb/landing-idb-cache-provider.tsx`](../src/features/home/landing-idb/landing-idb-cache-provider.tsx) | Restore → render → persist successful landing queries |
| [`src/features/home/components/landing-mobile-page-content.view.tsx`](../src/features/home/components/landing-mobile-page-content.view.tsx) | Same section order as `/` |
| [`src/lib/idb/landing-query-cache.ts`](../src/lib/idb/landing-query-cache.ts) | IndexedDB read/write; never deletes |
| [`src/lib/home-path.ts`](../src/lib/home-path.ts) | `/` and `/mobile` share home chrome |

---

## Difference from `/`

| | `/` | `/mobile` |
|---|---|---|
| Rendering | RSC shell + Suspense + server bootstrap | Client-only landing body |
| First paint data | Server fetch | IndexedDB, then network |
| Cache | React Query memory (`gcTime` ~10 min) | IndexedDB, infinite |
| Indexing | Public home | `noindex` |
| Intended client | Web / SEO | Mobile app shell |

---

## Limits

- Cache is **per browser / WebView origin**. Clearing site data in the OS or browser removes it.
- Private mode or a blocked IndexedDB falls back to network-only; the page still works.
- `/mobile` does not replace `/`. Deep links and SEO stay on `/`.
- A successful empty API response **is** new data and will replace that key. A failed request will not.
