import { notFound } from "next/navigation";

import { HintArticlePageView } from "@/features/hints/hint-article-page.view";
import { getHintArticle } from "@/features/hints/hints.config";

type HintArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export default async function HintArticlePage({ params }: HintArticlePageProps) {
  const { slug } = await params;
  const article = getHintArticle(slug);

  if (!article) {
    notFound();
  }

  return <HintArticlePageView article={article} />;
}
