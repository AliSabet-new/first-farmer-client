# Greenhouse forms & fields update

Branch: `green-house`  
Scope: nursery / capacity / space services only (not harvested produce marketplace).

This document summarizes what was implemented so greenhouse profile, inventory, capacity, and buyer-request forms match real Iranian نشا practice and stop hiding fields that already existed in the API/DB.

---

## Goals

1. Surface inventory/capacity fields that were already in Zod/DB but missing from the owner ledger UI.
2. Let owners edit greenhouse specialty after apply (not only at registration).
3. Show price, variety, tray info, and pickup/delivery on public surfaces.
4. Prefill buyer requests from product tiles (`inventoryId` / `capacityId`).
5. Add a few high-value nursery fields (`containerLabel`, `minOrderQty`, substrate, order notes, contact hours).

---

## Client changes

### Owner ledger (`greenhouse-ledger-panel.view.tsx` + ledger API)

- Full **inventory create/edit** form:
  - گونه، رقم، نوع گیاه (نشا/نهال/گلدانی)
  - موجود / بذر→نشا، مرحله، واحد
  - حجره در سینی، برچسب ظرف، تعداد، قیمت، حداقل سفارش
  - بستر کشت، آماده از تاریخ، یادداشت
  - وضعیت (فعال / تمام‌شده / خارج از عرضه)، نمایش (عمومی / مخفی)
- Shows **آزاد / رزرو** on each row; click row to edit; delete kept.
- **Capacity** form supports both intents:
  - `RENT_SPACE` (متر مربع + required date window)
  - `RESERVE_CAPACITY` (گونه / رقم / واحد نشا + optional window)
- Client hooks: create / **update (PATCH)** / delete for inventory and capacity.

### Profile specialty edit

- Greenhouse block on [`profile-service-edit-page.view.tsx`](../src/features/service-providers/hub/profile-service-edit-page.view.tsx):
  - سازه، مساحت، سیستم کشت، اقلیم، گونه‌ها
  - خدمات نشا / ظرفیت / اجاره
  - تحویل حضوری / ارسال
  - بستر پیش‌فرض، شرایط عمده، ساعات پاسخگویی
- `useUpdateServiceProfile` now sends `specialtyPayload`.

### Apply form

- Same new specialty fields: بستر پیش‌فرض، حداقل سفارش/شرایط عمده، ساعات پاسخگویی.
- `interestTags` remain unused for greenhouse (already submitted as `[]`).

### Public browse & cards

- Product tab uses real **`priceAmount`** (no longer always «توافقی»).
- Shows container/cells and ready stage when present.
- Deep links pass `inventoryId` / `capacityId`, `variety`, `unit`.
- List offering tiles do the same.
- Public specialty section shows **نحوه تحویل**, substrate, order notes, contact hours.

### Buyer request

- Fields: رقم، `targetInventoryId`, `targetCapacityId`.
- Prefill from query: crop, variety, unit, inventory/capacity id, stock/supply.
- **Hides** «مساحت (هکتار)» for greenhouse.
- Delivery/pickup options follow seller `pickupAvailable` / `deliveryAvailable`.

### Admin

- Service application specialty preview for GREENHOUSE expanded (سازه، مساحت، سیستم، اقلیم، گونه‌ها، خدمات، تحویل، بستر، شرایط، ساعات).

### Types / routes

- Greenhouse public types include price, cells, container, variety on capacity, windows.
- `serviceRequestPath` accepts `variety`, `unit`, `inventoryId`, `capacityId`.

---

## Server changes (companion repo)

Must be deployed/migrated with the client.

### Migration

- [`0123_greenhouse_nursery_fields.sql`](../../server/src/config/0123_greenhouse_nursery_fields.sql)
  - `container_label`, `min_order_qty`, `substrate` on `greenhouse_inventory_items`

### Schema / rules

- Enum `GREENHOUSE_SUBSTRATES`.
- Specialty Zod: optional `defaultSubstrate`, `orderNotes`, `contactHours`.
- Inventory Zod: `containerLabel`, `minOrderQty`, `substrate`.
- Capacity: rent space requires `windowFrom` / `windowTo`.
- Create/update inventory persists the new columns; public/owner serializers return them.
- Profile PATCH validates greenhouse specialty via `greenhouseSpecialtyIssues` when category includes GREENHOUSE.

---

## Out of scope (unchanged)

- Harvested produce SKUs on greenhouse profile (still product marketplace).
- Full nursery ERP (bench rows, CSV import, loss tracking).
- Escrow / city-nesha style payment hold.
- Dedicated lot detail page (deep-link + public tab are enough for now).

---

## Deploy checklist

1. Apply SQL migration `0123_greenhouse_nursery_fields.sql` on the server DB.
2. Deploy server, then client (`green-house` branch).
3. Smoke test:
   - Owner adds lot with رقم + سینی ۷۲ + قیمت → public card shows price/variety.
   - Edit specialty (ارسال) without re-apply → public «نحوه تحویل» updates.
   - Tap stock tile → request carries inventory id; delivery hidden if disabled.
   - Greenhouse request form has no hectare field.
