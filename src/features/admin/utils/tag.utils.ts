export const slugifyTagLabel = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^\w\u0600-\u06FF]+/g, "-")
    .replace(/^-+|-+$/g, "") || `tag-${Date.now()}`;
