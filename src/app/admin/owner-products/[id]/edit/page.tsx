import { AdminOwnerProductEditPage } from "@/features/admin/components/admin-owner-product-pages.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isFinite(productId) || productId <= 0) {
    return (
      <section className="py-12 text-center text-sm text-muted-foreground">
        شناسه محصول نامعتبر است.
      </section>
    );
  }

  return <AdminOwnerProductEditPage productId={productId} />;
}
