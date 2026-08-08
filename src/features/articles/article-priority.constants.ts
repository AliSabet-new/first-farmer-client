/** Matches server `BLOG_PRIORITY` in `blog.constants.ts`. */
export const ARTICLE_BLOG_PRIORITY = {
  SPECIAL: 1,
  TODAY_SPECIAL: 2,
  BREAKING: 3,
} as const;

export type ArticleBlogPriority =
  (typeof ARTICLE_BLOG_PRIORITY)[keyof typeof ARTICLE_BLOG_PRIORITY];

const PRIORITY_LABELS: Record<ArticleBlogPriority, string> = {
  [ARTICLE_BLOG_PRIORITY.SPECIAL]: "ویژه (کاروسل)",
  [ARTICLE_BLOG_PRIORITY.TODAY_SPECIAL]: "ویژه امروز",
  [ARTICLE_BLOG_PRIORITY.BREAKING]: "خبر فوری",
};

export const articleBlogPriorityLabel = (value: unknown): string | null => {
  const num = typeof value === "string" ? Number(value) : value;
  if (typeof num !== "number" || !Number.isFinite(num)) return null;
  return PRIORITY_LABELS[num as ArticleBlogPriority] ?? null;
};

export const ARTICLE_BLOG_PRIORITY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "", label: "عادی (بدون اولویت)" },
  {
    value: String(ARTICLE_BLOG_PRIORITY.SPECIAL),
    label: PRIORITY_LABELS[ARTICLE_BLOG_PRIORITY.SPECIAL],
  },
  {
    value: String(ARTICLE_BLOG_PRIORITY.TODAY_SPECIAL),
    label: PRIORITY_LABELS[ARTICLE_BLOG_PRIORITY.TODAY_SPECIAL],
  },
  {
    value: String(ARTICLE_BLOG_PRIORITY.BREAKING),
    label: PRIORITY_LABELS[ARTICLE_BLOG_PRIORITY.BREAKING],
  },
];
