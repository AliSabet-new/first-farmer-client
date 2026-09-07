import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ slug: string }>;
};

/** Legacy /suppliers/:slug business profiles → /product-suppliers/:slug */
export default async function LegacySupplierSlugRedirect({ params }: PageProps) {
  const { slug } = await params;
  if (slug === "apply" || slug === "apply-intro" || slug === "request") {
    redirect(
      slug === "apply"
        ? "/product-suppliers/apply"
        : slug === "request"
          ? "/product-suppliers/request"
          : "/services?apply=supplier",
    );
  }
  redirect(`/product-suppliers/${slug}`);
}
