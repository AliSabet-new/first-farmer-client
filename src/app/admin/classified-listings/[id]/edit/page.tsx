import { AdminClassifiedListingEditPage } from "@/features/admin/components/admin-classified-listing-pages.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const listingId = Number(id);

  if (!Number.isFinite(listingId) || listingId <= 0) {
    return (
      <section className="py-12 text-center text-sm text-muted-foreground">
        شناسه آگهی نامعتبر است.
      </section>
    );
  }

  return <AdminClassifiedListingEditPage listingId={listingId} />;
}
