import { SuppliersFeedView } from "@/features/suppliers";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "تأمین‌کنندگان نهاده",
  description:
    "فهرست تأمین‌کنندگان نهاده‌های کشاورزی در اول‌کشاورز — کود، بذر، سم و سایر نهاده‌ها.",
  path: "/inputs-suppliers",
});

export default function InputsSuppliersPage() {
  return <SuppliersFeedView kind="INPUTS" />;
}
