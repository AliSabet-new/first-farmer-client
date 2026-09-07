/** Sections an admin can flag when requesting service-provider application corrections. */
export const SERVICE_PROVIDER_CORRECTION_SECTIONS = [
  { id: "intro", label: "معرفی خدمات‌دهنده" },
  { id: "category", label: "تخصص و دسته خدمات" },
  { id: "coverage", label: "محدوده خدمت" },
  { id: "contacts", label: "راه‌های ارتباطی" },
  { id: "media", label: "تصاویر و ویدیو" },
] as const;

export type ServiceProviderCorrectionSectionId =
  (typeof SERVICE_PROVIDER_CORRECTION_SECTIONS)[number]["id"];

const SECTION_PREFIX = "بخش‌های نیازمند اصلاح:";

export const buildServiceProviderCorrectionReason = (
  sectionIds: string[],
  note: string,
): string => {
  const labels = SERVICE_PROVIDER_CORRECTION_SECTIONS.filter((section) =>
    sectionIds.includes(section.id),
  ).map((section) => section.label);
  const trimmed = note.trim();
  if (labels.length === 0) return trimmed;
  if (!trimmed) return `${SECTION_PREFIX} ${labels.join("، ")}`;
  return `${SECTION_PREFIX} ${labels.join("، ")}\n${trimmed}`;
};
