import type { ReactNode } from "react";

import { toPersianDate } from "@/features/admin/utils/admin-format.utils";

type DetailItem = {
  label: string;
  value?: ReactNode;
};

type AdminDetailInfoProps = {
  items: DetailItem[];
};

export const AdminDetailInfo = ({ items }: AdminDetailInfoProps) => (
  <dl className="grid gap-3 sm:grid-cols-2">
    {items.map((item) => (
      <div key={item.label} className="rounded-lg border bg-muted/20 px-3 py-2">
        <dt className="text-xs text-muted-foreground">{item.label}</dt>
        <dd className="mt-1 text-sm font-medium">{item.value ?? "—"}</dd>
      </div>
    ))}
  </dl>
);

export const buildListingDetailItems = (record: Record<string, unknown>) => [
  { label: "شناسه", value: record.id != null ? String(record.id) : null },
  { label: "عنوان", value: record.title != null ? String(record.title) : null },
  { label: "کاربر", value: record.userPhone != null ? String(record.userPhone) : null },
  {
    label: "وزن",
    value:
      record.weight != null && String(record.weight).trim() !== ""
        ? `${String(record.weight)} کیلوگرم`
        : null,
  },
  { label: "شهر", value: record.cityName != null ? String(record.cityName) : null },
  { label: "استان", value: record.provinceName != null ? String(record.provinceName) : null },
  { label: "زمان نمایش", value: toPersianDate(record.publishedAt as string) },
  {
    label: "پایان نمایش (تنظیم ادمین)",
    value: record.expiresAt ? toPersianDate(record.expiresAt as string) : "پیش‌فرض پلتفرم",
  },
  {
    label: "پایان نمایش (موثر)",
    value: toPersianDate(
      (record.visibilityExpiresAt as string | null | undefined) ??
        (record.expiresAt as string | null | undefined),
    ),
  },
  {
    label: "وضعیت مهلت",
    value: !record.publishedAt
      ? "بدون انتشار"
      : record.isExpired
        ? "منقضی"
        : "فعال",
  },
];
