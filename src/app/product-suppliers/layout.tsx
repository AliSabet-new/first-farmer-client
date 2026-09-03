import { ProductSuppliersLayoutShell } from "@/app/product-suppliers/product-suppliers-layout-shell";

export default function ProductSuppliersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProductSuppliersLayoutShell>{children}</ProductSuppliersLayoutShell>;
}
