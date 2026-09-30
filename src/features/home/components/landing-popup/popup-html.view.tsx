"use client";

import { useEffect, useMemo, useState } from "react";

import { compilePopupCss } from "@/features/home/components/landing-popup/compile-popup-css";
import { sanitizePopupHtml } from "@/features/home/components/landing-popup/sanitize-popup-html";

export const PopupHtml = ({ html, css }: { html: string; css: string }) => {
  const [ready, setReady] = useState(false);
  const safeHtml = useMemo(() => (ready ? sanitizePopupHtml(html) : ""), [html, ready]);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!safeHtml) return null;

  return (
    <div className="landing-popup-html max-h-[83dvh] overflow-y-auto rounded-2xl bg-background text-foreground [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden" dir="rtl">
      {css ? <style>{css}</style> : null}
      <div dangerouslySetInnerHTML={{ __html: safeHtml }} />
    </div>
  );
};

export const PopupHtmlPreview = ({ html, css = "" }: { html: string; css?: string }) => {
  const [compiled, setCompiled] = useState(css);

  useEffect(() => {
    setCompiled(css);
  }, [css]);

  useEffect(() => {
    const trimmed = html.trim();
    if (!trimmed) return;

    const timer = window.setTimeout(() => {
      compilePopupCss(trimmed)
        .then(setCompiled)
        .catch(() => undefined);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [html]);

  if (!html.trim()) return null;
  return <PopupHtml html={html} css={compiled} />;
};
