import { SuppliersFeedView } from "@/features/suppliers";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "تأمین‌کنندگان تجهیزات",
  description:
    "فهرست تأمین‌کنندگان ماشین‌آلات و تجهیزات کشاورزی در اول‌کشاورز.",
  path: "/equipment-suppliers",
});

export default function EquipmentSuppliersPage() {
  return <SuppliersFeedView kind="EQUIPMENT" />;
}
