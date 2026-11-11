# Landing page speed changes

The home page looks the same. These changes only cut waiting on a slow connection. Layout, copy, colors, and section order are unchanged.

## What was slow

The browser had to finish three things before the page could fill in:

1. Download the page shell and JavaScript.
2. Then call a separate API for each block (banner, stories, suppliers, products, prices, ads, news, events, hot searches, popup).
3. At the same time, download extra fonts and more than one large banner image.

On a slow network, each of those waits adds up.

## What changed

### Data is loaded with the page

The home page now asks the server for the landing data before the browser has to. The header can still appear immediately. The sections then receive that data as their first result, so they do not each wait on their own request.

If a request fails, that section still loads the old way in the browser.

Covered sections:

- Banners
- Video stories
- Newest suppliers
- Popup
- Owner products
- Market prices
- Ads
- News
- Events
- Hot searches

The same responses are kept for 60 seconds, and the browser is told it can reuse a landing response for 60 seconds (`stale-while-revalidate` for 5 minutes). A refresh inside that window does not download the JSON again.

### Images no longer fight the first banner

- Only the first banner is loaded with high priority. Later slides wait.
- The banner placeholder image is no longer preloaded in the page head, and it loads at low priority. The green placeholder background is still there.
- Supplier logos and listing photos load lazily.
- Story covers: the first three load immediately; the rest wait.
- Product, ad, and hot-search carousels prioritize only the first card.
- Popup images load at low priority so they do not delay the banner.

Optimized images from `next/image` can stay in cache for 24 hours.

### Fonts

IranSans is still the page font. Snapp and Kalameh are no longer preloaded on every visit. They still load on the screens that use them.

## What did not change

- Section order, titles, cards, and spacing
- Which items are shown
- Links and buttons
- The loading placeholders, when data is not ready yet

## Files

Client:

- `src/app/page.tsx`
- `src/app/layout.tsx`
- `src/features/home/landing-query.ts`
- `src/features/home/landing-initial-data.server.ts`
- `src/features/home/components/landing-page-content/landing-page-content.view.tsx`
- Landing section views and their `use-landing-*.api.ts` hooks
- `src/lib/fonts.ts`
- `src/lib/api-request/index.ts`
- `next.config.ts`

Server:

- `src/modules/landing/landing.routes.ts` (cache header on public landing GETs)
