import { SuppliersFeedView } from "@/features/suppliers";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "تأمین‌کنندگان محصول",
  description:
    "فهرست تأمین‌کنندگان محصولات کشاورزی در اول‌کشاورز — مشاهده پروفایل، محصولات و ارتباط مستقیم.",
  path: "/product-suppliers",
});

export default function ProductSuppliersPage() {
  return <SuppliersFeedView kind="PRODUCT" />;
}
