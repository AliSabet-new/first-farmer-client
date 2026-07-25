import { Fragment, type ReactNode } from "react";

/**
 * Lightweight, dependency-free "markdown-lite" for chat bubbles (WhatsApp style):
 *   *bold*   _italic_   ~strike~   `code`   ||red||
 *
 * Design goals:
 * - Zero dependencies / no bundle impact.
 * - Output is React nodes (auto-escaped) — no dangerouslySetInnerHTML, no XSS.
 * - Cheap: a few regex passes over already-visible text; callers memoize per message.
 * - Allows optional spaces before the closing marker (common with RTL image captions).
 */
type Rule = {
  regex: RegExp;
  render: (inner: ReactNode, key: string) => ReactNode;
};

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * open + non-space-led content + optional spaces + close
 * e.g. ||تست|| and ||تست || both match; "* 3 = 15 and *" does not.
 */
const marked = (open: string, close: string) => {
  const o = escapeRegExp(open);
  const c = escapeRegExp(close);
  return new RegExp(`${o}(\\S(?:[\\s\\S]*?\\S)?)\\s*${c}`, "g");
};

// `code` is first so its content is captured as a node and protected from other rules.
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

const applyRule = (
  nodes: ReactNode[],
  rule: Rule,
  ruleIndex: number,
): ReactNode[] =>
  nodes.flatMap((node, nodeIndex) => {
    if (typeof node !== "string") return node;

    const out: ReactNode[] = [];
    const re = new RegExp(rule.regex);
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
