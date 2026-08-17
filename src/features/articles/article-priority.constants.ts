/** Matches server `BLOG_PRIORITY` in `blog.constants.ts`. */
export const ARTICLE_BLOG_PRIORITY = {
  SPECIAL: 1,
  TODAY_SPECIAL: 2,
  BREAKING: 3,
  WARNING: 4,
  IMPORTANT: 5,
  NOTICE: 6,
} as const;

export type ArticleBlogPriority =
  (typeof ARTICLE_BLOG_PRIORITY)[keyof typeof ARTICLE_BLOG_PRIORITY];

const PRIORITY_LABELS: Record<ArticleBlogPriority, string> = {
  [ARTICLE_BLOG_PRIORITY.SPECIAL]: "ویژه",
  [ARTICLE_BLOG_PRIORITY.TODAY_SPECIAL]: "ویژه امروز",
  [ARTICLE_BLOG_PRIORITY.BREAKING]: "فوری",
  [ARTICLE_BLOG_PRIORITY.WARNING]: "هشدار",
  [ARTICLE_BLOG_PRIORITY.IMPORTANT]: "مهم",
  [ARTICLE_BLOG_PRIORITY.NOTICE]: "اطلاعیه",
};

export const articleBlogPriorityLabel = (value: unknown): string | null => {
  const num = typeof value === "string" ? Number(value) : value;
  if (typeof num !== "number" || !Number.isFinite(num)) return null;
  return PRIORITY_LABELS[num as ArticleBlogPriority] ?? null;
};

export const ARTICLE_BLOG_PRIORITY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "", label: "عادی (بدون نوع)" },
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
  {
    value: String(ARTICLE_BLOG_PRIORITY.WARNING),
    label: PRIORITY_LABELS[ARTICLE_BLOG_PRIORITY.WARNING],
  },
  {
    value: String(ARTICLE_BLOG_PRIORITY.IMPORTANT),
    label: PRIORITY_LABELS[ARTICLE_BLOG_PRIORITY.IMPORTANT],
  },
  {
    value: String(ARTICLE_BLOG_PRIORITY.NOTICE),
    label: PRIORITY_LABELS[ARTICLE_BLOG_PRIORITY.NOTICE],
  },
];
