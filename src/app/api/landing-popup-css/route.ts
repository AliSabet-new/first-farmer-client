import { NextResponse } from "next/server";

import { compilePopupHtmlCss } from "@/features/home/components/landing-popup/compile-popup-css.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { html?: unknown } | null;
  const html = typeof body?.html === "string" ? body.html.slice(0, 50_000) : "";

  try {
    const css = await compilePopupHtmlCss(html);
    return NextResponse.json({ css });
  } catch {
    return NextResponse.json({ message: "ساخت استایل انجام نشد" }, { status: 500 });
  }
}
