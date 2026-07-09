"use client";

import {
  isArticleHtmlBody,
  plainTextFromArticleBody,
  resolveArticleBodyHtml,
} from "@/features/articles/utils/article-body-html.utils";

export { isArticleHtmlBody, plainTextFromArticleBody };

type ArticleBodyViewProps = {
  body: string | null | undefined;
  className?: string;
};

export const ArticleBodyView = ({ body, className = "" }: ArticleBodyViewProps) => {
  if (!body?.trim()) {
    return <p className="text-gray-500">متنی برای این مقاله ثبت نشده است.</p>;
  }

  if (isArticleHtmlBody(body)) {
    return (
      <div
        dir="rtl"
        className={`prose prose-sm max-w-none text-justify leading-8 text-gray-700 prose-headings:font-bold prose-headings:text-gray-900 prose-a:text-emerald-700 prose-blockquote:border-r-4 prose-blockquote:border-emerald-500 prose-blockquote:pr-3 prose-img:my-4 prose-img:max-w-full prose-img:h-auto prose-img:rounded-lg ${className}`}
        dangerouslySetInnerHTML={{ __html: resolveArticleBodyHtml(body) }}
      />
    );
  }

  const paragraphs = body
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <div className={`space-y-4 text-sm leading-8 text-gray-700 ${className}`}>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="text-justify whitespace-pre-wrap">
          {paragraph}
        </p>
      ))}
    </div>
  );
};
