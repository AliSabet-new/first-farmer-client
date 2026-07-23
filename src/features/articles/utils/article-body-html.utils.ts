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
    display: "block",
    width: `${width}%`,
    maxWidth: "100%",
    marginTop: "1rem",
    marginBottom: "1rem",
    marginLeft,
    marginRight,
    clear: "both" as const,
    position: "relative" as const,
    zIndex: 1,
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
  mp4Url?: string | null;
  playerUrl?: string | null;
  width?: number;
  align?: ArticleImageAlign;
}) => {
  const width = readArticleImageWidth(input.width);
  const align = readArticleImageAlign(input.align);
  const title = input.title?.trim() || "ویدیو";
  const poster = input.thumbnailUrl?.trim() || "";
  const mp4 = input.mp4Url?.trim() || "";
  const player = input.playerUrl?.trim() || "";
  const safeTitle = escapeHtmlAttr(title);
  const safePoster = escapeHtmlAttr(poster);
  const safeMp4 = escapeHtmlAttr(mp4);
  const safePlayer = escapeHtmlAttr(player);

  // Real media preview so admin can see/use controls. Reader replaces this
  // whole marker with ArticleInlineVideo — keep data-* on the outer div only.
  // No <img>/<figure> — CKEditor Image otherwise hijacks the marker.
  let media = "";
  if (mp4) {
    media =
      `<video class="article-inline-video__player"` +
      ` src="${safeMp4}"` +
      (poster ? ` poster="${safePoster}"` : "") +
      ` controls playsinline preload="metadata"` +
      ` controlslist="nodownload"></video>`;
  } else if (player) {
    media =
      `<iframe class="article-inline-video__player"` +
      ` src="${safePlayer}"` +
      ` title="${safeTitle}"` +
      ` allow="autoplay; fullscreen; picture-in-picture"` +
      ` allowfullscreen` +
      ` loading="lazy"></iframe>`;
  } else if (poster) {
    media =
      `<div class="article-inline-video__poster" style="background-image:url('${safePoster}')" role="img" aria-label="${safeTitle}"></div>`;
  } else {
    media = `<div class="article-inline-video__poster" role="img" aria-label="${safeTitle}"></div>`;
  }

  return (
    `<div class="${ARTICLE_INLINE_VIDEO_CLASS}"` +
    ` contenteditable="false"` +
    ` data-video-public-id="${escapeHtmlAttr(input.publicId)}"` +
    ` data-article-width="${width}"` +
    ` data-article-align="${align}"` +
    ` data-video-title="${safeTitle}"` +
    (poster ? ` data-video-poster-url="${safePoster}"` : "") +
    (mp4 ? ` data-video-mp4-url="${safeMp4}"` : "") +
    (player ? ` data-video-player-url="${safePlayer}"` : "") +
    `>` +
    media +
    `<span class="article-inline-video__badge" contenteditable="false">ویدیو</span>` +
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

const appendArticleVideoMarkerMedia = (
  doc: Document,
  host: HTMLElement,
  input: {
    title: string;
    poster?: string;
    mp4?: string;
    player?: string;
  },
) => {
  host.replaceChildren();

  if (input.mp4) {
    const video = doc.createElement("video");
    video.className = "article-inline-video__player";
    video.setAttribute("src", input.mp4);
    if (input.poster) video.setAttribute("poster", input.poster);
    video.setAttribute("controls", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("preload", "metadata");
    video.setAttribute("controlslist", "nodownload");
    host.appendChild(video);
  } else if (input.player) {
    const iframe = doc.createElement("iframe");
    iframe.className = "article-inline-video__player";
    iframe.setAttribute("src", input.player);
    iframe.setAttribute("title", input.title);
    iframe.setAttribute("allow", "autoplay; fullscreen; picture-in-picture");
    iframe.setAttribute("allowfullscreen", "");
    iframe.setAttribute("loading", "lazy");
    host.appendChild(iframe);
  } else {
    const poster = doc.createElement("div");
    poster.className = "article-inline-video__poster";
    poster.setAttribute("role", "img");
    poster.setAttribute("aria-label", input.title);
    if (input.poster) {
      poster.style.backgroundImage = `url('${input.poster.replace(/'/g, "%27")}')`;
    }
    host.appendChild(poster);
  }

  const badge = doc.createElement("span");
  badge.className = "article-inline-video__badge";
  badge.setAttribute("contenteditable", "false");
  badge.textContent = "ویدیو";
  host.appendChild(badge);
};

/** Normalize legacy figure/img video markers into Image-safe div markers on save. */
export const normalizeArticleVideoMarkersForStorage = (html: string): string => {
  if (!html || typeof DOMParser === "undefined") return html;

  const doc = new DOMParser().parseFromString(`<div id="__article_root">${html}</div>`, "text/html");
  const root = doc.getElementById("__article_root");
  if (!root) return html;

  root.querySelectorAll("[data-video-public-id]").forEach((el) => {
    const publicId = el.getAttribute("data-video-public-id")?.trim();
    if (!publicId) {
      el.remove();
      return;
    }

    const title =
      el.getAttribute("data-video-title")?.trim() ||
      el.querySelector(".article-inline-video__label")?.textContent?.replace(/^ویدیو\s*—\s*/, "").trim() ||
      el.querySelector("figcaption")?.textContent?.trim() ||
      el.getAttribute("alt")?.trim() ||
      "ویدیو";
    const poster =
      el.getAttribute("data-video-poster-url")?.trim() ||
      el.querySelector("video[poster]")?.getAttribute("poster")?.trim() ||
      el.querySelector("img[data-video-poster]")?.getAttribute("src")?.trim() ||
      (el.tagName.toLowerCase() === "img" ? el.getAttribute("src")?.trim() : "") ||
      "";
    const mp4 =
      el.getAttribute("data-video-mp4-url")?.trim() ||
      el.querySelector("video.article-inline-video__player")?.getAttribute("src")?.trim() ||
      "";
    const player =
      el.getAttribute("data-video-player-url")?.trim() ||
      el.querySelector("iframe.article-inline-video__player")?.getAttribute("src")?.trim() ||
      "";

    const host =
      el.tagName.toLowerCase() === "div" && el.classList.contains(ARTICLE_INLINE_VIDEO_CLASS)
        ? (el as HTMLElement)
        : doc.createElement("div");

    if (host !== el) {
      host.className = ARTICLE_INLINE_VIDEO_CLASS;
      el.replaceWith(host);
    }

    host.setAttribute("contenteditable", "false");
    host.setAttribute("data-video-public-id", publicId);
    host.setAttribute(
      "data-article-width",
      String(readArticleImageWidth(el.getAttribute("data-article-width"))),
    );
    host.setAttribute(
      "data-article-align",
      readArticleImageAlign(el.getAttribute("data-article-align")),
    );
    host.setAttribute("data-video-title", title);
    host.removeAttribute("style");
    if (poster) host.setAttribute("data-video-poster-url", poster);
    else host.removeAttribute("data-video-poster-url");
    if (mp4) host.setAttribute("data-video-mp4-url", mp4);
    else host.removeAttribute("data-video-mp4-url");
    if (player) host.setAttribute("data-video-player-url", player);
    else host.removeAttribute("data-video-player-url");

    appendArticleVideoMarkerMedia(doc, host, { title, poster, mp4, player });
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
