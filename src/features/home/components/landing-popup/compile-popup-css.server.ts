import "server-only";

import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { compile } from "tailwindcss";

const require = createRequire(path.join(process.cwd(), "package.json"));

const POPUP_SCOPE = ".landing-popup-html";

let compilerPromise: ReturnType<typeof compile> | null = null;

function themeBlock() {
  const file = path.join(process.cwd(), "src/app/globals.css");
  if (!fs.existsSync(file)) return "";

  const globals = fs.readFileSync(file, "utf8");
  const start = globals.indexOf("@theme inline {");
  if (start < 0) return "";

  let depth = 0;
  for (let index = globals.indexOf("{", start); index < globals.length; index++) {
    const char = globals[index];
    if (char === "{") depth++;
    else if (char === "}") {
      depth--;
      if (depth === 0) return globals.slice(start, index + 1);
    }
  }

  return "";
}

async function loadStylesheet(id: string, base: string) {
  const resolved = id.startsWith(".")
    ? path.resolve(base, id)
    : require.resolve(id, { paths: [base, process.cwd()] });

  return {
    path: resolved,
    base: path.dirname(resolved),
    content: fs.readFileSync(resolved, "utf8"),
  };
}

function getCompiler() {
  if (!compilerPromise) {
    const base = path.join(process.cwd(), "src/app");
    const input = `@import "tailwindcss/theme";
@import "tailwindcss/utilities";
@custom-variant dark (&:is(.dark *));
${themeBlock()}
`;
    compilerPromise = compile(input, {
      base,
      loadStylesheet,
    });
  }

  return compilerPromise;
}

export function extractPopupClassNames(html: string): string[] {
  const classes = new Set<string>();
  const pattern = /\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;

  for (const match of html.matchAll(pattern)) {
    const value = match[1] ?? match[2] ?? "";
    for (const token of value.split(/\s+/)) {
      if (!token || token.length > 200) continue;
      if (/[<>{};]/.test(token) || /javascript:/i.test(token) || /expression\s*\(/i.test(token)) continue;
      classes.add(token);
      if (classes.size >= 500) return [...classes];
    }
  }

  return [...classes];
}

function scopePopupCss(css: string) {
  const prefixed = css.replace(/(^|\n)(\.[^{}\n]+?)\s*\{/g, `$1${POPUP_SCOPE} $2{`);
  return prefixed.replaceAll(":root, :host", POPUP_SCOPE);
}

export async function compilePopupHtmlCss(html: string) {
  const normalized = html.replace(/\bclassName=/g, "class=");
  const candidates = extractPopupClassNames(normalized);
  if (candidates.length === 0) return "";

  const compiler = await getCompiler();
  return scopePopupCss(compiler.build(candidates)).replace(/<\/?style/gi, "").slice(0, 120_000);
}
