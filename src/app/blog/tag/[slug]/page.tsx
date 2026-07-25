import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ slug: string }>;
};

/** Legacy path → nuqs query on /blog */
export default async function BlogTagRedirectPage({ params }: PageProps) {
  const { slug } = await params;
  redirect(`/blog?tag=${encodeURIComponent(decodeURIComponent(slug))}`);
}
