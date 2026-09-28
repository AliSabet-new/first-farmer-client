export async function compilePopupCss(html: string) {
  const trimmed = html.trim();
  if (!trimmed) return "";

  const response = await fetch("/api/landing-popup-css", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ html: trimmed.slice(0, 50_000) }),
  });

  if (!response.ok) throw new Error("ساخت استایل انجام نشد");

  const data = (await response.json()) as { css?: string };
  return data.css ?? "";
}
