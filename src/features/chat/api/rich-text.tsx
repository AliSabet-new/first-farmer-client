import { Fragment, type ReactNode } from "react";

/**
 * Lightweight, dependency-free "markdown-lite" for chat bubbles (WhatsApp style):
 *   *bold*   _italic_   ~strike~   `code`
 *
 * Design goals:
 * - Zero dependencies / no bundle impact.
 * - Output is React nodes (auto-escaped) — no dangerouslySetInnerHTML, no XSS.
 * - Cheap: a few regex passes over already-visible text; callers memoize per message.
 */
type Rule = {
  regex: RegExp;
  render: (inner: ReactNode, key: string) => ReactNode;
};

// Content must start and end with a non-space char (avoids matching "* *").
// Written without lookbehind for older Safari/iOS compatibility.
// `code` is first so its content is captured as a node and protected from other rules.
const RULES: Rule[] = [
  {
    regex: /`(\S|\S.*?\S)`/g,
    render: (c, k) => (
      <code key={k} className="rounded bg-black/10 px-1 py-0.5 font-mono text-[0.85em] dark:bg-white/15">
        {c}
      </code>
    ),
  },
  { regex: /\|\|(\S|\S.*?\S)\|\|/g, render: (c, k) => <span key={k} className="text-red-500 dark:text-red-400">{c}</span> },
  { regex: /\*(\S|\S.*?\S)\*/g, render: (c, k) => <strong key={k}>{c}</strong> },
  { regex: /_(\S|\S.*?\S)_/g, render: (c, k) => <em key={k}>{c}</em> },
  { regex: /~(\S|\S.*?\S)~/g, render: (c, k) => <s key={k}>{c}</s> },
];

// Fast path: skip all work when there are no formatting markers at all.
const HAS_MARKER = /[*_~`|]/;

const applyRule = (nodes: ReactNode[], rule: Rule, ruleIndex: number): ReactNode[] =>
  nodes.flatMap((node, nodeIndex) => {
    if (typeof node !== "string") return node;

    const out: ReactNode[] = [];
    const re = new RegExp(rule.regex);
    let last = 0;
    let matchIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = re.exec(node)) !== null) {
      if (match.index > last) out.push(node.slice(last, match.index));
      out.push(rule.render(match[1], `${ruleIndex}-${nodeIndex}-${matchIndex++}`));
      last = match.index + match[0].length;
    }

    if (out.length === 0) return node;
    if (last < node.length) out.push(node.slice(last));
    return out;
  });

export const renderRichText = (text: string | null | undefined): ReactNode => {
  if (!text) return text ?? null;
  if (!HAS_MARKER.test(text)) return text;

  let nodes: ReactNode[] = [text];
  RULES.forEach((rule, ruleIndex) => {
    nodes = applyRule(nodes, rule, ruleIndex);
  });

  return nodes.map((node, index) => <Fragment key={index}>{node}</Fragment>);
};

/** Strip formatting markers for plain contexts (inbox previews, notifications). */
export const stripRichText = (text: string | null | undefined): string => {
  if (!text) return "";
  if (!HAS_MARKER.test(text)) return text;
  let out = text;
  RULES.forEach((rule) => {
    out = out.replace(new RegExp(rule.regex), "$1");
  });
  return out;
};
