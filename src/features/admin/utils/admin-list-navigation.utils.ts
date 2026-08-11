export const ADMIN_LIST_RETURN_PARAM = "return";

export function buildAdminListReturnQuery(page: number, q: string, approval: string): string {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  const search = q.trim();
  if (search) params.set("q", search);
  const approvalValue = approval.trim();
  if (approvalValue) params.set("approval", approvalValue);
  return params.toString();
}

export function appendAdminListReturnToHref(href: string, returnQuery: string): string {
  if (!returnQuery) return href;
  const separator = href.includes("?") ? "&" : "?";
  return `${href}${separator}${ADMIN_LIST_RETURN_PARAM}=${encodeURIComponent(returnQuery)}`;
}

export function parseAdminListReturnQuery(raw: string | null): string | null {
  if (!raw) return null;

  const parsed = new URLSearchParams(raw);
  const safe = new URLSearchParams();
  const page = parsed.get("page");
  const q = parsed.get("q");
  const approval = parsed.get("approval");

  if (page && /^\d+$/.test(page) && Number(page) > 1) safe.set("page", page);
  if (q) safe.set("q", q);
  if (approval) safe.set("approval", approval);

  const value = safe.toString();
  return value || null;
}

export function resolveAdminListHref(listHref: string, returnQuery: string | null): string {
  if (!returnQuery) return listHref;
  return `${listHref}?${returnQuery}`;
}
