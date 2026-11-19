# Landing slow-network speed

Branch: `green-house`  
Scope: home (`/`) load and soft-navigation UX only. **No landing redesign** — layout, copy, colors, and section order stay the same. **UI must not change**; only load timing / JS weight / deferral.

This document summarizes what was implemented so the home chrome stays usable on Slow-3G / Save-Data, without waiting for bootstrap or fighting bandwidth after hydrate.

---

## Goals

1. Stream **header + tab bar + services** before bootstrap / banners finish.
2. Keep **LCP banner** on a parallel path (`/landing/banners`), not gated on suppliers.
3. Shrink the home client graph: below-fold is a separate dynamic chunk; no single fat `LandingPageContent` client island.
4. Lite mode (Save-Data / 2G): skip popup, defer stories clips & below-fold IO, gate realtime on `/`.
5. Soft navigations stay interruptible with immediate pending feedback.

---

## What changed (pass 1 + pass 2)

### Shell streaming

- [`src/app/page.tsx`](../src/app/page.tsx): header + tabs outside landing; landing is an **RSC shell** with nested Suspense.
- Services render **outside** Suspense (static shortcut grid — no bootstrap wait).
- Stories Suspense → bootstrap covers; Banner Suspense → `/landing/banners` + preload link; Mid Suspense → suppliers + knowledge + below-fold.
- [`src/app/loading.tsx`](../src/app/loading.tsx): home-shaped skeleton for soft nav to `/`.

### RSC islands (pass 2)

- [`landing-page-content.view.tsx`](../src/features/home/components/landing-page-content/landing-page-content.view.tsx) is a **Server Component** composing tiny client islands.
- Below-fold carousels live in [`landing-below-fold-rail`](../src/features/home/components/landing-below-fold-rail/) and load via `dynamic(..., { ssr: false })`.
- Owner-products stays between services and newest-suppliers (order unchanged).

### React Query — no immediate refetch storm

- [`landing-query.ts`](../src/features/home/landing-query.ts): `withLandingCache(initialData)` sets `initialDataUpdatedAt` + `staleTime` ≥ 60s.
- Below-fold aggregate still feeds section hooks as `initialData`.

### Deferred secondary work

- **Stories:** covers from bootstrap; full clips on idle, or on open only (Save-Data / 2G).
- **Popup:** skipped entirely in lite mode; otherwise idle / delayed fetch.
- **Below-fold IO:** `rootMargin` 120px normally, `0px` in lite; `content-visibility: auto` while waiting.
- **Realtime on `/`:** [`DeferredRealtimeShell`](../src/providers/deferred-realtime-shell.view.tsx) delays socket connect, push prompt, and profile warmup until idle / interaction (longer on constrained nets).

### Banner / LCP

- Parallel `loadLandingBannersForLcp()` + `<link rel="preload" fetchPriority="high">`.
- Static first-slide LCP (`BannerFirstSlide`); Swiper upgrades after mount.
- Removed competing head preload for nav logo (LCP is the banner).

### Soft navigation UX

- Pending bar, tab pending affordance, network-aware prefetch, stall recovery (unchanged from pass 1).

### Helpers

- [`src/lib/network-connection.ts`](../src/lib/network-connection.ts) — `getLandingLiteMode()`, Save-Data / 2G, stall ms.
- Lite deferrals are **client-detected** so home keeps `revalidate = 60` (no `headers()` → no forced dynamic).

---

## Soft JS budget (aspirational)

- Aim for ~150–200KB compressed JS attributable to `/` first load (exclude shared framework).
- Measure: production build → Slow-3G → Network panel filtered to JS for document + hydrated chunks.

---

## What SSR actually covers

Bootstrap (`/landing/bootstrap`) seeds:

- Story **covers** (not full clips)
- Newest suppliers

Banners prefer `/landing/banners` for LCP. Below-fold still uses `/landing/below-fold` after viewport approach.

---

## What did not change

- Section order, titles, cards, spacing, or visual design
- Full PWA rewrite / Cache Components migration
- Expanding IranSans; Snapp/Kalameh stay `preload: false`
- No “load more” button (lite uses tighter IO only)

---

## Slow-3G smoke checklist

- [ ] Header + tabs + **services tiles** visible while banner/suppliers still streaming
- [ ] First banner image is LCP (preload + static slide before Swiper)
- [ ] Navigate away from home mid-load (interruptible)
- [ ] No duplicate banner / below-fold storm right after hydrate
- [ ] Stories ring works from covers; full clips on open (especially Save-Data)
- [ ] Save-Data / 2G: popup never fetches; below-fold waits for true viewport; socket/push delayed on `/`
- [ ] Soft nav to `/` still shows home-shaped skeleton

---

## Primary files

Client:

- `src/app/page.tsx`, `src/app/loading.tsx`, `src/app/layout.tsx`
- `src/features/home/components/landing-page-content/`
- `src/features/home/components/landing-below-fold-rail/`
- `src/features/home/components/landing-owner-products-slot/`
- `src/features/home/components/landing-bootstrap-effects/`
- `src/features/home/landing-initial-data.server.ts`
- `src/features/home/landing-query.ts`
- `src/features/home/components/landing-banner/`
- `src/features/home/components/landing-lazy-section/`
- `src/lib/network-connection.ts`
- `src/providers/deferred-realtime-shell.view.tsx`
- `src/providers/socket-provider/`
- `docs/landing-page-changes.md`
