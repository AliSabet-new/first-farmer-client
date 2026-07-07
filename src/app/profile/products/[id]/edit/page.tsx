import { ProductCreatePageView } from "@/features/products/create/product-create-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileProductEditPage({ params }: PageProps) {
  const { id } = await params;
  return <ProductCreatePageView editProductId={Number(id)} />;
}
