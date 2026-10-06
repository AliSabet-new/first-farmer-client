# How the create forms work

Product and ad registration use the same phone-width wizard. Page 1 is images. Page 2 is the shared details. Price and location follow. The header, cards, and next button look the same on every page. They are copied in each form, not shared as one component.

## The page shell

Every create page is a centered column, right to left, on a light gray background.

- Width: `max-w-md`, full viewport height, `bg-muted/30`, `dir="rtl"`, extra bottom padding so the last fields clear the button.
- Header: fixed to the top of the column, `bg-background/95` with a blur and a bottom border.
- Title: 16px bold, for example `ثبت محصول جدید`.
- Subtitle: 12px muted, for example `مرحله ۲ از ۴ — مشخصات`.
- Progress: one bar per page, `h-1.5`, small gap. Pages you have reached are `bg-primary`. The rest are `bg-muted`.
- Body: `px-4`, starts below the fixed header (`pt-[5.75rem]`).
- Cards: `rounded-2xl border border-border bg-card p-4`, fields stacked with `space-y-4`.
- Next button: stuck to the bottom of the form, full width, `rounded-xl`, tall (`py-5`), arrow on the left.

Back in the header returns one page. On page 1 it leaves the form. **انصراف** leaves without saving.

When the current page is incomplete, Next stays visible but turns muted gray and cannot be pressed.

## The four pages

Product (`/products/new`) and ad (`/ads/new`) use the same order.

| Page | Label | What you fill in | Next turns on when |
| --- | --- | --- | --- |
| 1 | تصاویر | Photos, and an optional video | At least 1 image |
| 2 | مشخصات | Title, category, description, plus a few extras | Those required fields pass |
| 3 | قیمت | Price, or توافقی | Price is above zero, or توافقی is on |
| 4 | موقعیت | Province and city | Province and city are chosen |

Nothing is sent to the server until the last page. The last button says **ثبت محصول** or **ثبت آگهی** instead of **مرحله بعد**.

### 1. Images

Two cards.

- Gallery title is 14px bold, with a required mark.
- Count sits in a green pill, for example `3/10`.
- Tiles are square, `rounded-xl`, three columns.
- The first photo is the cover: green ring (`ring-2 ring-primary/20`) and a **کاور** badge. Other photos can be promoted to cover.
- An empty dashed tile says **افزودن یا کشیدن**. Dropping files works.
- Limits: 1 to 10 images, jpeg / png / webp, 8 MB each.
- An amber tip sits under the grid: `border-amber-200 bg-amber-50 text-amber-900`, 12px.
- A second card holds the optional video. Video does not count toward the image minimum.

Images live in component state until submit. They are not a Zod field, so this page checks the gallery count instead of validating the form.

### 2. Common details

One card. Labels sit above the control. Required fields show a red mark. Errors are 14px under the field.

Shared fields:

- **عنوان** — text, at least 3 characters, at most 255.
- **دسته‌بندی** — a row that opens a bottom sheet. It is not a native dropdown.
- **توضیحات** — textarea, 5 rows, cannot be resized, at least 10 characters.
- Category extras appear when that category has attribute presets.

Products also ask:

- **وضعیت محصول** — native select, `h-11 rounded-lg`.
- Harvest date when the status needs it.
- Pre-sale days when the status is پیش‌فروش. Default is shown as helper text under the input.

Ads also ask **نوع آگهی** (sale, rent, wanted, service).

### 3. Price

One card.

- **قیمت توافقی** is a row: title, one-line hint, toggle. Turning it on clears the price and the listing shows توافقی everywhere.
- Price and discount stay in the card. Discount is 0 to 100 percent.
- Products also ask weight and unit (`kg`, `ton`, `gram`, `pack`, `count`). Weight must be greater than zero.
- Fixed price and exchangeable are switches.

Next is enabled when the price is above zero, or توافقی is on. Products also need a valid weight.

### 4. Location

- Province and city open a location sheet.
- **منطقه / محله** is an optional text field in the same card.
- Products need a map pin only when the status is قبل از برداشت.
- An amber note, outside the form card, says the listing is reviewed before it goes public.

## How moving between pages works

The current page is the `step` query, for example `/products/new?step=details`.

- Next validates the current page, then pushes the next `step` onto browser history. The browser back button returns one page.
- A 350ms lock ignores a second tap, so a double click cannot skip a page.
- A full reload always returns to images. Typed values are not stored, so a mid-form URL is replaced with the first step.
- The wizard hook is `useListingFormWizardStep` in `src/features/listings/create/use-listing-form-wizard.ts`.

Each form keeps three pieces of its own:

1. A Zod schema for the whole form (`mode: "onChange"`).
2. A `STEP_FIELDS` map: which fields belong to which page. The media page is an empty list.
3. A ready-check (`isProductStepReady` / `isAdStepReady`) that grays out Next before Zod runs.

Files:

- `src/features/products/create/product-create-page.view.tsx`
- `src/features/products/create/api/create-product.schema.ts`
- `src/features/ads/create/ad-create-page.view.tsx`
- `src/features/ads/create/api/create-ad.schema.ts`
- `src/features/listings/create/listing-form-step-ready.ts`
- `src/features/products/create/components/product-image-uploader.view.tsx`

## Style recipe

Copy these when a new form should look the same.

| Piece | Classes |
| --- | --- |
| Page | `mx-auto min-h-dvh w-full max-w-md bg-muted/30 pb-28`, `dir="rtl"` |
| Header | `fixed inset-x-0 top-0 z-30 mx-auto w-full max-w-md border-b border-border bg-background/95 backdrop-blur` |
| Progress bar, done | `h-1.5 flex-1 rounded-full bg-primary` |
| Progress bar, ahead | `h-1.5 flex-1 rounded-full bg-muted` |
| Form card | `space-y-4 rounded-2xl border border-border bg-card p-4` |
| Select | `flex h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm` |
| Amber note | `rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900` |
| Next / submit | `w-full rounded-xl py-5` |
| Next, incomplete | `bg-muted text-muted-foreground`, `disabled`, `disabled:opacity-100` |
| Cover photo | `border-primary ring-2 ring-primary/20`, badge `bg-primary text-primary-foreground` |
| Add-photo tile | `aspect-square rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 text-primary` |

## Same shell, different page order

These forms use the same wizard hook and the same header, bars, cards, and sticky button. Membership forms do not start with an image.

| Form | Pages | Where |
| --- | --- | --- |
| New product | Images, details, price, location | `/products/new` |
| New ad | Images, details, price, location | `/ads/new` |
| Supplier catalog item | Images, details, price and capacity | Supplier product create |
| Become a supplier | Intro, activity, contacts, images, review | `/product-suppliers/apply`, and the inputs and equipment twins |
| Become a service provider | Intro, specialty, place, images, review | `/services/drone/apply`, and combine / lab |

Supplier catalog steps are `CREATE_SUPPLIER_PRODUCT_STEPS` in `src/features/supplier-products/create/api/create-supplier-product.schema.ts`. Membership steps are `SUPPLIER_APPLY_STEPS` and `SERVICE_PROVIDER_APPLY_STEPS`.
