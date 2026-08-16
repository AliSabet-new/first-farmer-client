import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const parseOrigin = (raw?: string | null) => {
  if (!raw?.trim() || raw.startsWith("/")) return null;
  try {
    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
    return new URL(withProtocol);
  } catch {
    return null;
  }
};

const apiOrigin = () => {
  const raw = process.env.API_SERVER_URL ?? process.env.NEXT_PUBLIC_STORAGE_URL ?? "http://localhost:5000";
  const url = parseOrigin(raw) ?? parseOrigin("http://localhost:5000");
  return url ? `${url.protocol}//${url.host}` : "http://localhost:5000";
};

const proxySecret = () =>
  process.env.PAYMENT_PROXY_SECRET ||
  (process.env.NODE_ENV === "development" ? "dev-payment-proxy" : "");

const resultUrl = (status: string, message?: string) => {
  const url = new URL("/verify", "http://local.invalid");
  url.searchParams.set("status", status);
  if (message) url.searchParams.set("message", message);
  return url.pathname + url.search;
};

const collectFields = async (request: NextRequest) => {
  const fields: Record<string, string> = {};
  request.nextUrl.searchParams.forEach((value, key) => {
    fields[key] = value;
  });

  const contentType = request.headers.get("content-type") || "";
  if (request.method === "GET") return fields;

  try {
    if (contentType.includes("application/json")) {
      const json = (await request.json()) as Record<string, unknown>;
      for (const [key, value] of Object.entries(json ?? {})) {
        if (value != null) fields[key] = String(value);
      }
      return fields;
    }

    const form = await request.formData();
    form.forEach((value, key) => {
      if (typeof value === "string") fields[key] = value;
    });
  } catch {
    // empty / already consumed
  }

  return fields;
};

const forwardToApi = async (request: NextRequest) => {
  const secret = proxySecret();
  if (!secret) {
    return NextResponse.redirect(new URL(resultUrl("error", "درگاه پرداخت پیکربندی نشده است."), request.url));
  }

  const fields = await collectFields(request);
  const callbackUrl = `${apiOrigin()}/api/v1/payments/sep/callback`;

  try {
    const response = await fetch(callbackUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Payment-Proxy-Secret": secret,
        "X-Payment-Proxy": "1",
      },
      body: JSON.stringify(fields),
      cache: "no-store",
    });

    const payload = (await response.json().catch(() => null)) as
      | { data?: { redirectTo?: string }; message?: string }
      | null;
    const redirectTo = payload?.data?.redirectTo;

    if (redirectTo && /^https?:\/\//i.test(redirectTo)) {
      return NextResponse.redirect(redirectTo, 302);
    }

    if (redirectTo?.startsWith("/")) {
      return NextResponse.redirect(new URL(redirectTo, request.url), 302);
    }

    const message = payload?.message || "تأیید پرداخت ناموفق بود.";
    return NextResponse.redirect(new URL(resultUrl("error", message), request.url), 302);
  } catch {
    return NextResponse.redirect(
      new URL(resultUrl("error", "ارتباط با سرور پرداخت برقرار نشد."), request.url),
      302,
    );
  }
};

export const GET = forwardToApi;
export const POST = forwardToApi;
