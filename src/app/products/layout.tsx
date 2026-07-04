import { ProductsLayoutShell } from "@/app/products/products-layout-shell";

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return <ProductsLayoutShell>{children}</ProductsLayoutShell>;
}
