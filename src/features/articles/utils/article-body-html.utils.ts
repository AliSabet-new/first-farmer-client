import { STORAGE_URL } from "@/constants";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

const HTML_BODY_PATTERN = /<\/?[a-z][\s\S]*>/i;
const SRC_ATTR_PATTERN = /\bsrc=(["'])(.*?)\1/gi;

export type ArticleImageAlign = "left" | "center" | "right";

export const ARTICLE_IMAGE_ALIGNS: ArticleImageAlign[] = ["right", "center", "left"];
export const DEFAULT_ARTICLE_IMAGE_ALIGN: ArticleImageAlign = "center";
export const DEFAULT_ARTICLE_IMAGE_WIDTH = 100;
export const MIN_ARTICLE_IMAGE_WIDTH = 15;
export const MAX_ARTICLE_IMAGE_WIDTH = 100;

export const readArticleImageWidth = (
  value: string | number | null | undefined,
  fallback = DEFAULT_ARTICLE_IMAGE_WIDTH,
) => {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.min(MAX_ARTICLE_IMAGE_WIDTH, Math.max(MIN_ARTICLE_IMAGE_WIDTH, parsed));
};

export const readArticleImageAlign = (value: string | null | undefined): ArticleImageAlign => {
  if (value === "left" || value === "center" || value === "right") return value;
  return DEFAULT_ARTICLE_IMAGE_ALIGN;
};

export const readArticleImageWidthFromAttrs = (attrs: string) => {
  const match = attrs.match(/data-article-width=(["'])(\d+)\1/i);
  return readArticleImageWidth(match?.[2]);
};

export const readArticleImageAlignFromAttrs = (attrs: string) => {
  const match = attrs.match(/data-article-align=(["'])(left|center|right)\1/i);
  return readArticleImageAlign(match?.[2]);
};

export const buildArticleImageInlineStyle = (
  widthPercent: number,
  align: ArticleImageAlign = DEFAULT_ARTICLE_IMAGE_ALIGN,
) => {
  const width = readArticleImageWidth(widthPercent);
  const marginLeft = align === "left" ? "0" : "auto";
  const marginRight = align === "right" ? "0" : "auto";

  return `display:block;width:${width}%;max-width:100%;height:auto;margin-top:1rem;margin-bottom:1rem;margin-left:${marginLeft};margin-right:${marginRight};`;
};

const applyArticleImageLayoutAttrs = (attrs: string) => {
  const width = readArticleImageWidthFromAttrs(attrs);
  const align = readArticleImageAlignFromAttrs(attrs);
  const style = buildArticleImageInlineStyle(width, align);

  let nextAttrs = attrs.replace(/\sstyle=(["'])[^"']*\1/i, "");
  if (/\bdata-article-width=/i.test(nextAttrs)) {
    nextAttrs = nextAttrs.replace(/\bdata-article-width=(["'])\d+\1/i, `data-article-width="${width}"`);
  } else {
    nextAttrs += ` data-article-width="${width}"`;
  }

  if (/\bdata-article-align=/i.test(nextAttrs)) {
    nextAttrs = nextAttrs.replace(
      /\bdata-article-align=(["'])(left|center|right)\1/i,
      `data-article-align="${align}"`,
    );
  } else {
    nextAttrs += ` data-article-align="${align}"`;
  }

  return `${nextAttrs} style="${style}"`;
};

const stripHtml = (html: string) =>
  html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const isArticleHtmlBody = (body: string | null | undefined) =>
  Boolean(body && HTML_BODY_PATTERN.test(body));

export const plainTextFromArticleBody = (body: string | null | undefined) => {
  if (!body) return "";
  return isArticleHtmlBody(body) ? stripHtml(body) : body;
};

export const normalizeArticleStoragePath = (value: string): string =>
  value.replace(/^\.\//, "").replace(/^\/+/, "");

export const resolveArticleBodyHtml = (html: string): string => {
  const withImgPaths = html.replace(/<img\b([^>]*?)>/gi, (match, attrs) => {
    const pathMatch = attrs.match(/data-storage-path=(["'])(.*?)\1/i);
    const srcMatch = attrs.match(/\bsrc=(["'])(.*?)\1/i);
    const rawPath = pathMatch?.[2] ?? srcMatch?.[2];
    if (!rawPath) return match;

    const trimmed = rawPath.trim();
    if (trimmed.startsWith("data:")) return match;

    const resolved =
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? trimmed
        : (resolveStorageUrl(normalizeArticleStoragePath(trimmed)) ?? trimmed);

    let nextAttrs = attrs;
    if (srcMatch) {
      nextAttrs = nextAttrs.replace(/\bsrc=(["'])(.*?)\1/i, `src="${resolved}"`);
    } else {
      nextAttrs = ` src="${resolved}"${nextAttrs}`;
    }

    nextAttrs = applyArticleImageLayoutAttrs(nextAttrs);

    return `<img${nextAttrs}>`;
  });

  return withImgPaths.replace(SRC_ATTR_PATTERN, (_, quote, src) => {
    const trimmed = src.trim();
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
      return `src=${quote}${trimmed}${quote}`;
    }

    const resolved = resolveStorageUrl(normalizeArticleStoragePath(trimmed));
    return `src=${quote}${resolved ?? trimmed}${quote}`;
  });
};

const toStoredArticleImagePath = (raw: string): string => {
  let value = raw.trim();
  if (!value || value.startsWith("data:") || value.startsWith("blob:")) return "";

  const storageBase = STORAGE_URL?.replace(/\/$/, "");
  if (storageBase && value.startsWith(storageBase)) {
    value = value.slice(storageBase.length).replace(/^\/+/, "");
  }

  try {
    if (/^https?:\/\//i.test(value)) {
      value = new URL(value).pathname.replace(/^\/+/, "");
    }
  } catch {
    // keep the original string and normalize below
  }

  if (value.startsWith("/public/")) value = value.slice(1);
  value = normalizeArticleStoragePath(value);
  return value.startsWith("public/articles/") ? value : "";
};

export const prepareArticleBodyForStorage = (html: string): string => {
  if (!html) return html;

  const withImgPaths = html.replace(/<img\b([^>]*?)>/gi, (_match, attrs) => {
    const pathMatch = attrs.match(/data-storage-path=(["'])(.*?)\1/i);
    const srcMatch = attrs.match(/\bsrc=(["'])(.*?)\1/i);
    const path =
      toStoredArticleImagePath(pathMatch?.[2] ?? "") ||
      toStoredArticleImagePath(srcMatch?.[2] ?? "");

    if (!path) return `<img${attrs}>`;

    let nextAttrs = attrs;
    if (/\bsrc=/i.test(nextAttrs)) {
      nextAttrs = nextAttrs.replace(/\bsrc=(["'])(.*?)\1/i, `src="${path}"`);
    } else {
      nextAttrs = ` src="${path}"${nextAttrs}`;
    }

    if (/\bdata-storage-path=/i.test(nextAttrs)) {
      nextAttrs = nextAttrs.replace(/\bdata-storage-path=(["'])(.*?)\1/i, `data-storage-path="${path}"`);
    } else {
      nextAttrs += ` data-storage-path="${path}"`;
    }

    nextAttrs = nextAttrs.replace(/\sstyle=(["'])[^"']*\1/i, "");
    return `<img${nextAttrs}>`;
  });

  return withImgPaths.replace(SRC_ATTR_PATTERN, (_, quote, src) => {
    const articlePath = toStoredArticleImagePath(src);
    if (articlePath) return `src=${quote}${articlePath}${quote}`;

    let value = src.trim();
    const storageBase = STORAGE_URL?.replace(/\/$/, "");
    if (storageBase && value.startsWith(storageBase)) {
      value = value.slice(storageBase.length).replace(/^\/+/, "");
    }
    if (value.startsWith("/public/")) value = value.slice(1);
    if (!value.startsWith("public/") && !value.startsWith("http") && !value.startsWith("data:")) {
      value = normalizeArticleStoragePath(value);
    }
    return `src=${quote}${value}${quote}`;
  });
};
