"use client";

import { Fragment, type ReactNode } from "react";

/**
 * Lightweight chat text:
 *   *bold*  _italic_  ~strike~  `code`  ||red||
 *   + auto-link URLs (http/https/www)
 *
 * Linkify runs BEFORE format markers so URLs with `_` are not broken by italic.
 * Output is React nodes (escaped) — no dangerouslySetInnerHTML.
 */

type Rule = {
  regex: RegExp;
  render: (inner: ReactNode, key: string) => ReactNode;
};

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const marked = (open: string, close: string) => {
  const o = escapeRegExp(open);
  const c = escapeRegExp(close);
  return new RegExp(`${o}(\\S(?:[\\s\\S]*?\\S)?)\\s*${c}`, "g");
};

const RULES: Rule[] = [
  {
    regex: marked("`", "`"),
    render: (c, k) => (
      <code
        key={k}
        className="rounded bg-black/15 px-1 py-0.5 font-mono text-[0.85em] text-inherit dark:bg-white/20"
      >
        {c}
      </code>
    ),
  },
  {
    regex: marked("||", "||"),
    render: (c, k) => (
      <span key={k} className="font-semibold text-red-500 dark:text-red-400">
        {c}
      </span>
    ),
  },
  {
    regex: marked("*", "*"),
    render: (c, k) => (
      <strong key={k} className="font-bold">
        {c}
      </strong>
    ),
  },
  {
    regex: marked("_", "_"),
    render: (c, k) => (
      <em key={k} className="italic">
        {c}
      </em>
    ),
  },
  {
    regex: marked("~", "~"),
    render: (c, k) => (
      <s key={k} className="line-through opacity-90">
        {c}
      </s>
    ),
  },
];

const HAS_MARKER = /[*_~`|]/;
/**
 * Match http(s) and www links. Keep it greedy on the path, then trim trailing
 * punctuation that usually belongs to the sentence.
 */
const URL_PATTERN =
  "(?:https?:\\/\\/|www\\.)[^\\s<>\"'\\\\]+";
const HAS_URL = /(?:https?:\/\/|www\.)/i;

const TRAILING_PUNCT = /[.,;:!?\u060C\u061B)\]}>"'»]+$/g;

const trimUrl = (raw: string) => raw.replace(TRAILING_PUNCT, "");

const toHref = (raw: string): string | null => {
  const cleaned = trimUrl(raw).replace(/[\u200e\u200f\u202a-\u202e]/g, "");
  if (!cleaned) return null;
  if (/^https?:\/\//i.test(cleaned)) return cleaned;
  if (/^www\./i.test(cleaned)) return `https://${cleaned}`;
  return null;
};

const ChatLink = ({ href, children }: { href: string; children: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    dir="ltr"
    className="cursor-pointer break-all font-medium underline underline-offset-2"
    onClick={(event) => {
      event.stopPropagation();
    }}
  >
    {children}
  </a>
);

const applyRule = (
  nodes: ReactNode[],
  rule: Rule,
  ruleIndex: number,
): ReactNode[] =>
  nodes.flatMap((node, nodeIndex) => {
    if (typeof node !== "string") return [node];

    const out: ReactNode[] = [];
    const re = new RegExp(rule.regex.source, rule.regex.flags);
    let last = 0;
    let matchIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = re.exec(node)) !== null) {
      const inner = match[1] ?? "";
      if (!inner) continue;

      if (match.index > last) out.push(node.slice(last, match.index));
      out.push(rule.render(inner, `${ruleIndex}-${nodeIndex}-${matchIndex++}`));
      last = match.index + match[0].length;
    }

    if (out.length === 0) return [node];
    if (last < node.length) out.push(node.slice(last));
    return out;
  });

const linkifyText = (text: string, keyPrefix: string): ReactNode[] => {
  if (!HAS_URL.test(text)) return [text];

  const out: ReactNode[] = [];
  const re = new RegExp(URL_PATTERN, "gi");
  let last = 0;
  let matchIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    const raw = match[0] ?? "";
    const display = trimUrl(raw);
    const href = toHref(display);
    const trailing = display ? raw.slice(display.length) : "";

    if (match.index > last) out.push(text.slice(last, match.index));

    if (href && display) {
      out.push(
        <ChatLink key={`${keyPrefix}-${matchIndex++}`} href={href}>
          {display}
        </ChatLink>,
      );
      if (trailing) out.push(trailing);
    } else {
      out.push(raw);
    }

    last = match.index + raw.length;
  }

  if (out.length === 0) return [text];
  if (last < text.length) out.push(text.slice(last));
  return out;
};

export const renderRichText = (text: string | null | undefined): ReactNode => {
  if (!text) return text ?? null;

  const hasMarkers = HAS_MARKER.test(text);
  const hasUrls = HAS_URL.test(text);
  if (!hasMarkers && !hasUrls) return text;

  // Linkify first so format markers (especially _) cannot split URLs.
  let nodes: ReactNode[] = hasUrls ? linkifyText(text, "url") : [text];

  if (hasMarkers) {
    RULES.forEach((rule, ruleIndex) => {
      nodes = applyRule(nodes, rule, ruleIndex);
    });
  }

  return nodes.map((node, index) => <Fragment key={index}>{node}</Fragment>);
};

/** Strip formatting markers for plain contexts (inbox previews, notifications). */
export const stripRichText = (text: string | null | undefined): string => {
  if (!text) return "";
  if (!HAS_MARKER.test(text)) return text;
  let out = text;
  RULES.forEach((rule) => {
    out = out.replace(new RegExp(rule.regex.source, rule.regex.flags), "$1");
  });
  return out;
};

/** Extract http(s)/www URLs from a chat message body. */
export const extractUrls = (text: string | null | undefined): string[] => {
  if (!text || !HAS_URL.test(text)) return [];
  const re = new RegExp(URL_PATTERN, "gi");
  const urls: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const href = toHref(trimUrl(match[0] ?? ""));
    if (href && !urls.includes(href)) urls.push(href);
  }
  return urls;
};