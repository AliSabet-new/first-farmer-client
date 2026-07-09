import { redirect } from "next/navigation";

type NewsDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function NewsDetailPage({ params }: NewsDetailPageProps) {
  const { id } = await params;
  redirect(`/blog/${id}`);
}
