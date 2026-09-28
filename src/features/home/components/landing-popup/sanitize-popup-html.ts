const ALLOWED_TAGS = new Set([
  "a",
  "article",
  "b",
  "blockquote",
  "br",
  "button",
  "div",
  "em",
  "figcaption",
  "figure",
  "footer",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hr",
  "i",
  "img",
  "li",
  "ol",
  "p",
  "picture",
  "section",
  "small",
  "source",
  "span",
  "strong",
  "table",
  "tbody",
  "td",
  "th",
  "thead",
  "tr",
  "u",
  "ul",
]);

const DROP_WITH_CONTENT = new Set([
  "base",
  "embed",
  "form",
  "iframe",
  "input",
  "link",
  "math",
  "meta",
  "object",
  "option",
  "script",
  "select",
  "style",
  "svg",
  "textarea",
]);

const GLOBAL_ATTRS = new Set(["class", "dir", "title", "role", "aria-label", "aria-hidden"]);

const safeUrl = (value: string, kind: "link" | "media") => {
  const url = value.trim();
  if (!url || /javascript\s*:/i.test(url)) return null;
  if (url.startsWith("/") || url.startsWith("#")) return url;
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
  if (kind === "media" && /^data:image\/(?:png|jpe?g|webp|gif);/i.test(url)) return url;
  return null;
};

const safeStyle = (value: string) => {
  const style = value.replace(/\/\*[\s\S]*?\*\//g, "").trim();
  if (!style || style.length > 800) return null;
  if (/expression\s*\(|javascript\s*:|@import|behavior|-moz-binding/i.test(style)) return null;
  if (/url\s*\(\s*(?!['"]?(?:https?:|\/))/i.test(style)) return null;
  return style;
};

const sanitizeElement = (element: Element) => {
  const tag = element.tagName.toLowerCase();

  if (DROP_WITH_CONTENT.has(tag)) {
    element.remove();
    return;
  }

  if (!ALLOWED_TAGS.has(tag)) {
    const parent = element.parentNode;
    const children = [...element.childNodes];
    if (parent) {
      for (const child of children) parent.insertBefore(child, element);
    }
    element.remove();
    for (const child of children) {
      if (child instanceof Element) sanitizeElement(child);
    }
    return;
  }

  for (const attr of [...element.attributes]) {
    const name = attr.name.toLowerCase();
    if (name.startsWith("on") || name === "srcdoc" || name === "formaction") {
      element.removeAttribute(attr.name);
      continue;
    }

    if (GLOBAL_ATTRS.has(name)) continue;

    if (name === "style") {
      const style = safeStyle(attr.value);
      if (style) element.setAttribute("style", style);
      else element.removeAttribute(attr.name);
      continue;
    }

    if ((tag === "a" || tag === "button") && name === "href") {
      const href = safeUrl(attr.value, "link");
      if (href) element.setAttribute("href", href);
      else element.removeAttribute(attr.name);
      continue;
    }

    if ((tag === "img" || tag === "source") && name === "src") {
      const src = safeUrl(attr.value, "media");
      if (src) element.setAttribute("src", src);
      else element.removeAttribute(attr.name);
      continue;
    }

    if (tag === "img" && (name === "alt" || name === "width" || name === "height" || name === "loading")) continue;
    if ((tag === "td" || tag === "th") && (name === "colspan" || name === "rowspan")) continue;
    if (tag === "a" && name === "target") {
      if (attr.value === "_blank") element.setAttribute("rel", "noopener noreferrer");
      else element.removeAttribute(attr.name);
      continue;
    }
    if (tag === "a" && name === "rel") continue;
    if (tag === "button" && name === "type") {
      if (attr.value !== "button") element.setAttribute("type", "button");
      continue;
    }

    element.removeAttribute(attr.name);
  }

  if (tag === "button" && !element.getAttribute("type")) element.setAttribute("type", "button");

  for (const child of [...element.children]) sanitizeElement(child);
};

export function sanitizePopupHtml(html: string) {
  if (!html.trim() || typeof window === "undefined") return "";

  const normalized = html.replace(/\bclassName=/g, "class=");
  const doc = new DOMParser().parseFromString(`<div>${normalized}</div>`, "text/html");
  const root = doc.body.firstElementChild;
  if (!root) return "";

  for (const child of [...root.children]) sanitizeElement(child);
  return root.innerHTML.trim();
}
