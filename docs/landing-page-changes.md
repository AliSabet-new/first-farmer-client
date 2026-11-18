# Landing slow-network speed

Branch: `green-house`  
Scope: home (`/`) load and soft-navigation UX only. **No landing redesign** — layout, copy, colors, and section order stay the same.

This document summarizes what was implemented so the home chrome stays usable on Slow-3G / Save-Data, without waiting for bootstrap or fighting bandwidth after hydrate.

---

## Goals

1. Stream **header + tab bar** before `/landing/bootstrap` finishes.
2. Stop post-hydrate refetch / JS fights (stories clips, popup, Swiper, duplicate section fetches).
3. Make soft navigations **interruptible** with immediate pending feedback.
4. Keep the landing looking identical; optimize timing only.

---

## What changed

### Shell streaming

- [`src/app/page.tsx`](../src/app/page.tsx): `AppHeaderWithSuspense` + `MobileTabBarWithSuspense` render **outside** Suspense.
- Bootstrap content waits inside `<Suspense fallback={<LandingHomeSkeleton />}>`.
- [`src/app/loading.tsx`](../src/app/loading.tsx): home-shaped skeleton for soft nav to `/`.

### React Query — no immediate refetch storm

- [`landing-query.ts`](../src/features/home/landing-query.ts): `withLandingCache(initialData)` sets `initialDataUpdatedAt` + `staleTime` ≥ 60s.
- Newest-suppliers hook seeds the same way when SSR data exists.
- Below-fold aggregate still feeds section hooks as `initialData` so individual endpoints do not double-fetch after `/landing/below-fold`.

### Deferred secondary work

- **Stories:** ring uses bootstrap **covers**; full `/landing/stories` clips load on idle, or on open (Save-Data / 2G = open only).
- **Popup:** `/landing/popups` after idle / short delay; longer delay on constrained nets.
- **Counts ticker:** skips framer-motion when `prefers-reduced-motion` or Save-Data / 2G.
- **Below-fold IO:** `rootMargin` tightened to `120px`.

### Banner / main thread

- Static first-slide LCP (`BannerFirstSlide` + priority `next/image`).
- Swiper loads via `dynamic(..., { ssr: false })` and replaces the static slide after mount.

### Soft navigation UX

- Thin global pending bar: `NavigationPendingIndicator`.
- Tab / create links: `useLinkStatus` pending affordance + network-aware `prefetch` (`useRoutePrefetch`).
- `NavigationStallRecovery`: ~4.5s on constrained nets, ~9s otherwise; short grace if a loading skeleton is already visible.

### Helpers

- [`src/lib/network-connection.ts`](../src/lib/network-connection.ts) — Save-Data / 2G / stall ms / reduced motion.
- [`src/hooks/use-route-prefetch.ts`](../src/hooks/use-route-prefetch.ts)

---

## What SSR actually covers

Bootstrap (`/landing/bootstrap`) seeds only:

- Banners
- Story **covers** (not full clips)
- Newest suppliers

Below-fold sections share one `/landing/below-fold` aggregate after they approach the viewport. Earlier docs that claimed broader SSR coverage were wrong relative to the code; this pass aligns docs with reality.

---

## What did not change

- Section order, titles, cards, spacing, or visual design
- Full PWA rewrite / Cache Components migration
- Expanding IranSans; Snapp/Kalameh stay `preload: false`

---

## Slow-3G smoke checklist

- [ ] Header + tabs visible and **clickable** while banner/suppliers still streaming
- [ ] Navigate away from home mid-load (interruptible; pending bar or tab highlight)
- [ ] Network panel: no duplicate banner / below-fold storm right after hydrate
- [ ] Stories ring works from covers; full clips load on open
- [ ] LCP remains the first banner image (static slide before Swiper)
- [ ] Save-Data / emulated 2G: tab/create prefetch off; popup/stories secondary work delayed

---

## Primary files

Client:

- `src/app/page.tsx`, `src/app/loading.tsx`
- `src/features/home/components/landing-home-skeleton/`
- `src/features/home/landing-query.ts`
- `src/features/home/components/landing-banner/`
- `src/features/home/components/landing-stories/`
- `src/features/home/components/landing-popup/`
- `src/features/home/components/landing-lazy-section/`
- `src/lib/network-connection.ts`
- `src/hooks/use-route-prefetch.ts`
- `src/providers/navigation-pending-indicator.tsx`
- `src/providers/navigation-stall-recovery.tsx`
- `src/providers/navigation-history-root.tsx`
- `src/components/mobile-tab-bar/components/tab-item/`
- `src/components/mobile-tab-bar/components/nav-create-button/`
- `src/styles/app-interaction.css`
- `docs/landing-page-changes.md`
