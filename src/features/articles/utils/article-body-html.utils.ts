import { STORAGE_URL } from "@/constants";
import { resolveStorageUrl } from "@/features/profile/profile.utils";

const HTML_BODY_PATTERN = /<\/?[a-z][\s\S]*>/i;
const SRC_ATTR_PATTERN = /\bsrc=(["'])(.*?)\1/gi;

/**
 * Matches video markers as:
 * - `<div … data-video-public-id="…">…</div>` (preferred — CKEditor Image-safe)
 * - `<figure … data-video-public-id="…">…</figure>` (legacy)
 * - `<img … data-video-public-id="…">` (CKEditor may hoist attrs onto the image)
 */
const VIDEO_MARKER_PATTERN =
  /<(?:div|figure)\b([^>]*\bdata-video-public-id=(["'])([^"']+)\2[^>]*)>([\s\S]*?)<\/(?:div|figure)>|<img\b([^>]*\bdata-video-public-id=(["'])([^"']+)\6[^>]*)\s*\/?>/gi;

export type ArticleImageAlign = "left" | "center" | "right";

export type ArticleBodyHtmlSegment = {
  type: "html";
  html: string;
};

export type ArticleBodyVideoSegment = {
  type: "video";
  publicId: string;
  width: number;
  align: ArticleImageAlign;
};

export type ArticleBodySegment = ArticleBodyHtmlSegment | ArticleBodyVideoSegment;

export const ARTICLE_IMAGE_ALIGNS: ArticleImageAlign[] = ["right", "center", "left"];
export const DEFAULT_ARTICLE_IMAGE_ALIGN: ArticleImageAlign = "center";
export const DEFAULT_ARTICLE_IMAGE_WIDTH = 100;
export const MIN_ARTICLE_IMAGE_WIDTH = 15;
export const MAX_ARTICLE_IMAGE_WIDTH = 100;

export const ARTICLE_INLINE_VIDEO_CLASS = "article-inline-video";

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

export const buildArticleVideoWrapperStyle = (
  widthPercent: number,
  align: ArticleImageAlign = DEFAULT_ARTICLE_IMAGE_ALIGN,
) => {
  const width = readArticleImageWidth(widthPercent);
  const marginLeft = align === "left" ? "0" : "auto";
  const marginRight = align === "right" ? "0" : "auto";

  return {
    width: `${width}%`,
    maxWidth: "100%",
    marginTop: "1rem",
    marginBottom: "1rem",
    marginLeft,
    marginRight,
  } as const;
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
  const withoutVideos = body.replace(VIDEO_MARKER_PATTERN, " ");
  return isArticleHtmlBody(withoutVideos) ? stripHtml(withoutVideos) : withoutVideos;
};

export const normalizeArticleStoragePath = (value: string): string =>
  value.replace(/^\.\//, "").replace(/^\/+/, "");

const escapeHtmlAttr = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Remove leftover CKEditor image widgets that were video posters only. */
export const stripOrphanArticleVideoPosters = (html: string): string => {
  if (!html || typeof DOMParser === "undefined") {
    return html
      .replace(
        /<figure\b[^>]*>\s*<img\b[^>]*\bdata-video-poster=(["'])[^"']*\1[^>]*>\s*(?:<figcaption\b[^>]*>[\s\S]*?<\/figcaption>\s*)?<\/figure>/gi,
        "",
      )
      .replace(/<img\b[^>]*\bdata-video-poster=(["'])[^"']*\1[^>]*>/gi, "");
  }

  const doc = new DOMParser().parseFromString(`<div id="__article_root">${html}</div>`, "text/html");
  const root = doc.getElementById("__article_root");
  if (!root) return html;

  root.querySelectorAll("img[data-video-poster]").forEach((img) => {
    const figure = img.closest("figure");
    if (figure && !figure.hasAttribute("data-video-public-id")) {
      figure.remove();
      return;
    }
    img.remove();
  });

  return root.innerHTML;
};

export const extractArticleVideoPublicIds = (html: string | null | undefined): string[] => {
  if (!html) return [];
  const ids: string[] = [];
  const seen = new Set<string>();

  if (typeof DOMParser !== "undefined") {
    const doc = new DOMParser().parseFromString(`<div id="__article_root">${html}</div>`, "text/html");
    const root = doc.getElementById("__article_root");
    root?.querySelectorAll("[data-video-public-id]").forEach((el) => {
      const publicId = el.getAttribute("data-video-public-id")?.trim();
      if (!publicId || seen.has(publicId)) return;
      seen.add(publicId);
      ids.push(publicId);
    });
    return ids;
  }

  const pattern = new RegExp(VIDEO_MARKER_PATTERN.source, "gi");
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) !== null) {
    const publicId = (match[3] || match[7])?.trim();
    if (!publicId || seen.has(publicId)) continue;
    seen.add(publicId);
    ids.push(publicId);
  }
  return ids;
};

const splitWithDom = (html: string): ArticleBodySegment[] => {
  const doc = new DOMParser().parseFromString(`<div id="__article_root">${html}</div>`, "text/html");
  const root = doc.getElementById("__article_root");
  if (!root) return [{ type: "html", html }];

  const markers = Array.from(root.querySelectorAll("[data-video-public-id]"));
  const videos: ArticleBodyVideoSegment[] = [];

  markers.forEach((el, index) => {
    const publicId = el.getAttribute("data-video-public-id")?.trim();
    if (!publicId) {
      el.remove();
      return;
    }

    videos.push({
      type: "video",
      publicId,
      width: readArticleImageWidth(el.getAttribute("data-article-width")),
      align: readArticleImageAlign(el.getAttribute("data-article-align")),
    });

    el.replaceWith(doc.createComment(`ARTICLE_VIDEO_${index}`));
  });

  // Drop orphan poster images left behind when CKEditor split the widget.
  root.querySelectorAll("img[data-video-poster]").forEach((img) => {
    const figure = img.closest("figure");
    if (figure && !figure.querySelector("[data-video-public-id]")) {
      figure.remove();
      return;
    }
    img.remove();
  });

  const serialized = root.innerHTML;
  if (videos.length === 0) {
    return serialized.trim() ? [{ type: "html", html: serialized }] : [];
  }

  const segments: ArticleBodySegment[] = [];
  const parts = serialized.split(/<!--ARTICLE_VIDEO_(\d+)-->/);

  for (let i = 0; i < parts.length; i += 1) {
    if (i % 2 === 0) {
      const chunk = parts[i] ?? "";
      if (chunk.trim()) segments.push({ type: "html", html: chunk });
      continue;
    }

    const videoIndex = Number(parts[i]);
    const video = videos[videoIndex];
    if (video) segments.push(video);
  }

  return segments;
};

const splitWithRegex = (html: string): ArticleBodySegment[] => {
  const segments: ArticleBodySegment[] = [];
  const pattern = new RegExp(VIDEO_MARKER_PATTERN.source, "gi");
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(html)) !== null) {
    const before = html.slice(lastIndex, match.index);
    if (before.trim()) {
      segments.push({ type: "html", html: stripOrphanArticleVideoPosters(before) });
    }

    const attrs = match[1] || match[5] || "";
    const publicId = (match[3] || match[7])?.trim();
    if (publicId) {
      segments.push({
        type: "video",
        publicId,
        width: readArticleImageWidthFromAttrs(attrs),
        align: readArticleImageAlignFromAttrs(attrs),
      });
    }

    lastIndex = match.index + match[0].length;
  }

  const after = html.slice(lastIndex);
  if (after.trim()) {
    segments.push({ type: "html", html: stripOrphanArticleVideoPosters(after) });
  }

  return segments;
};

export const splitArticleBodyByVideoMarkers = (
  html: string | null | undefined,
): ArticleBodySegment[] => {
  if (!html?.trim()) return [];
  return typeof DOMParser !== "undefined" ? splitWithDom(html) : splitWithRegex(html);
};

export const buildArticleInlineVideoHtml = (input: {
  publicId: string;
  thumbnailUrl?: string | null;
  title?: string | null;
  width?: number;
  align?: ArticleImageAlign;
}) => {
  const width = readArticleImageWidth(input.width);
  const align = readArticleImageAlign(input.align);
  const title = input.title?.trim() || "ویدیو";
  const poster = input.thumbnailUrl?.trim() || "";
  const safeTitle = escapeHtmlAttr(title);
  const safePoster = escapeHtmlAttr(poster);
  const bg = poster ? ` style="background-image:url('${safePoster}')"` : "";

  // No <img>/<figure> — CKEditor Image plugin otherwise hijacks the marker and
  // leaves the poster mid-article while the player lands elsewhere.
  return (
    `<div class="${ARTICLE_INLINE_VIDEO_CLASS}"` +
    ` data-video-public-id="${escapeHtmlAttr(input.publicId)}"` +
    ` data-article-width="${width}"` +
    ` data-article-align="${align}"` +
    ` data-video-title="${safeTitle}"` +
    (poster ? ` data-video-poster-url="${safePoster}"` : "") +
    `${bg}>` +
    `<span class="article-inline-video__label">ویدیو — ${safeTitle}</span>` +
    `</div>`
  );
};

export const resolveArticleBodyHtml = (html: string): string => {
  const withImgPaths = html.replace(/<img\b([^>]*?)>/gi, (match, attrs) => {
    // Keep video poster thumbs as external URLs; don't apply article image layout.
    if (/\bdata-video-poster=/i.test(attrs)) {
      const srcMatch = attrs.match(/\bsrc=(["'])(.*?)\1/i);
      const rawPath = srcMatch?.[2]?.trim();
      if (
        !rawPath ||
        rawPath.startsWith("data:") ||
        rawPath.startsWith("http://") ||
        rawPath.startsWith("https://")
      ) {
        return match;
      }
      const resolved = resolveStorageUrl(normalizeArticleStoragePath(rawPath)) ?? rawPath;
      return `<img${attrs.replace(/\bsrc=(["'])(.*?)\1/i, `src="${resolved}"`)}>`;
    }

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

  return withImgPaths.replace(SRC_ATTR_PATTERN, (_full, quote, src) => {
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

/** Normalize legacy figure/img video markers into Image-safe div markers on save. */
export const normalizeArticleVideoMarkersForStorage = (html: string): string => {
  if (!html || typeof DOMParser === "undefined") return html;

  const doc = new DOMParser().parseFromString(`<div id="__article_root">${html}</div>`, "text/html");
  const root = doc.getElementById("__article_root");
  if (!root) return html;

  root.querySelectorAll("[data-video-public-id]").forEach((el) => {
    if (el.tagName.toLowerCase() === "div" && el.classList.contains(ARTICLE_INLINE_VIDEO_CLASS)) {
      return;
    }

    const publicId = el.getAttribute("data-video-public-id")?.trim();
    if (!publicId) {
      el.remove();
      return;
    }

    const title =
      el.getAttribute("data-video-title")?.trim() ||
      el.querySelector("figcaption")?.textContent?.trim() ||
      el.getAttribute("alt")?.trim() ||
      "ویدیو";
    const poster =
      el.getAttribute("data-video-poster-url")?.trim() ||
      el.querySelector("img[data-video-poster]")?.getAttribute("src")?.trim() ||
      (el.tagName.toLowerCase() === "img" ? el.getAttribute("src")?.trim() : "") ||
      "";

    const replacement = doc.createElement("div");
    replacement.className = ARTICLE_INLINE_VIDEO_CLASS;
    replacement.setAttribute("data-video-public-id", publicId);
    replacement.setAttribute(
      "data-article-width",
      String(readArticleImageWidth(el.getAttribute("data-article-width"))),
    );
    replacement.setAttribute(
      "data-article-align",
      readArticleImageAlign(el.getAttribute("data-article-align")),
    );
    replacement.setAttribute("data-video-title", title);
    if (poster) {
      replacement.setAttribute("data-video-poster-url", poster);
      replacement.style.backgroundImage = `url('${poster.replace(/'/g, "%27")}')`;
    }
    const label = doc.createElement("span");
    label.className = "article-inline-video__label";
    label.textContent = `ویدیو — ${title}`;
    replacement.appendChild(label);

    const parent = el.parentElement;
    el.replaceWith(replacement);
    parent?.querySelectorAll("img[data-video-poster]").forEach((img) => {
      const figure = img.closest("figure");
      if (figure && !figure.hasAttribute("data-video-public-id")) figure.remove();
      else img.remove();
    });
  });

  root.querySelectorAll("img[data-video-poster]").forEach((img) => {
    const figure = img.closest("figure");
    if (figure && !figure.hasAttribute("data-video-public-id")) figure.remove();
    else img.remove();
  });

  return root.innerHTML;
};

export const prepareArticleBodyForStorage = (html: string): string => {
  if (!html) return html;

  const normalizedVideos = normalizeArticleVideoMarkersForStorage(html);

  const withImgPaths = normalizedVideos.replace(/<img\b([^>]*?)>/gi, (_match, attrs) => {
    if (/\bdata-video-poster=/i.test(attrs)) {
      return `<img${attrs}>`;
    }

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
    const trimmed = String(src).trim();
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
      return `src=${quote}${trimmed}${quote}`;
    }

    const articlePath = toStoredArticleImagePath(src);
    if (articlePath) return `src=${quote}${articlePath}${quote}`;

    let value = trimmed;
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
