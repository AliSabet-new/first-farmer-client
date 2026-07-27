/** Sections an admin can flag when requesting supplier application corrections. */
export const SUPPLIER_CORRECTION_SECTIONS = [
  { id: "intro", label: "معرفی کسب‌وکار" },
  { id: "activity", label: "زمینه فعالیت و همکاری" },
  { id: "contacts", label: "راه‌های ارتباطی" },
  { id: "media", label: "تصاویر و ویدیو" },
] as const;

export type SupplierCorrectionSectionId =
  (typeof SUPPLIER_CORRECTION_SECTIONS)[number]["id"];

const SECTION_PREFIX = "بخش‌های نیازمند اصلاح:";

export const buildSupplierCorrectionReason = (
  sectionIds: string[],
  note: string,
): string => {
  const labels = SUPPLIER_CORRECTION_SECTIONS.filter((section) =>
    sectionIds.includes(section.id),
  ).map((section) => section.label);
  const trimmed = note.trim();
  if (labels.length === 0) return trimmed;
  if (!trimmed) return `${SECTION_PREFIX} ${labels.join("، ")}`;
  return `${SECTION_PREFIX} ${labels.join("، ")}\n${trimmed}`;
};

export const parseSupplierCorrectionReason = (
  reason?: string | null,
): { sections: string[]; note: string } => {
  const raw = reason?.trim() ?? "";
  if (!raw) return { sections: [], note: "" };

  if (!raw.startsWith(SECTION_PREFIX)) {
    return { sections: [], note: raw };
  }

  const rest = raw.slice(SECTION_PREFIX.length).trim();
  const [firstLine, ...noteLines] = rest.split("\n");
  const labels = (firstLine ?? "")
    .split("،")
    .map((item) => item.trim())
    .filter(Boolean);
  const sections = SUPPLIER_CORRECTION_SECTIONS.filter((section) =>
    labels.includes(section.label),
  ).map((section) => section.label);

  return {
    sections,
    note: noteLines.join("\n").trim(),
  };
};
