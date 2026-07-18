import { AdminArticleEditorPage } from "@/features/admin/components/admin-articles-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const articleId = Number(id);

  if (!Number.isFinite(articleId) || articleId <= 0) {
    return (
      <section className="py-12 text-center text-sm text-muted-foreground">شناسه مقاله نامعتبر است.</section>
    );
  }

  return <AdminArticleEditorPage articleId={articleId} />;
}
