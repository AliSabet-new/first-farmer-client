export const toWebsiteUrl = (value?: string | null) => {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export const toInstagramUrl = (value?: string | null) => {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("@")) return `https://instagram.com/${trimmed.slice(1)}`;
  if (/^(www\.)?instagram\.com\//i.test(trimmed)) return `https://${trimmed.replace(/^https?:\/\//i, "")}`;
  return `https://instagram.com/${trimmed.replace(/^@/, "")}`;
};

export const toTelegramUrl = (value?: string | null) => {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("@")) return `https://t.me/${trimmed.slice(1)}`;
  if (/^(www\.)?t\.me\//i.test(trimmed)) return `https://${trimmed.replace(/^https?:\/\//i, "")}`;
  return `https://t.me/${trimmed.replace(/^@/, "")}`;
};

export const encodeExternalHref = (href: string) => {
  try {
    return encodeURI(href);
  } catch {
    return href;
  }
};
