export const ADMIN_MEMBERSHIP_KINDS = [
  "PRODUCT",
  "INPUTS",
  "EQUIPMENT",
  "SERVICE",
] as const;

export type AdminMembershipKind = (typeof ADMIN_MEMBERSHIP_KINDS)[number];

export const ADMIN_MEMBERSHIP_KIND_LABELS: Record<AdminMembershipKind, string> = {
  PRODUCT: "تأمین‌کننده محصول",
  INPUTS: "تأمین‌کننده نهاده",
  EQUIPMENT: "تأمین‌کننده تجهیزات",
  SERVICE: "خدمات‌دهنده کشاورزی",
};

export const ADMIN_MEMBERSHIP_PAGE_COPY: Record<
  AdminMembershipKind,
  { title: string; description: string; empty: string }
> = {
  PRODUCT: {
    title: "عضویت تأمین‌کننده محصول",
    description: "بررسی و تأیید درخواست عضویت تأمین عمده محصول",
    empty: "درخواست عضویت محصولی با این فیلتر نیست.",
  },
  INPUTS: {
    title: "عضویت تأمین‌کننده نهاده",
    description: "بررسی و تأیید درخواست عضویت تأمین نهاده",
    empty: "درخواست عضویت نهاده‌ای با این فیلتر نیست.",
  },
  EQUIPMENT: {
    title: "عضویت تأمین‌کننده تجهیزات",
    description: "بررسی و تأیید درخواست عضویت تأمین تجهیزات و ماشین‌آلات",
    empty: "درخواست عضویت تجهیزاتی با این فیلتر نیست.",
  },
  SERVICE: {
    title: "عضویت خدمات‌دهنده",
    description: "بررسی و تأیید درخواست عضویت خدمات‌دهندگان کشاورزی",
    empty: "درخواست عضویت خدمات‌دهنده‌ای با این فیلتر نیست.",
  },
};

export const adminMembershipBasePath = (kind: AdminMembershipKind) => {
  if (kind === "INPUTS") return "/admin/inputs-applications";
  if (kind === "EQUIPMENT") return "/admin/equipment-applications";
  if (kind === "SERVICE") return "/admin/service-applications";
  return "/admin/supplier-applications";
};

export const adminMembershipDetailPath = (
  kind: AdminMembershipKind,
  id: number,
) => `${adminMembershipBasePath(kind)}/${id}`;

export const adminMembershipNewPath = (kind: AdminMembershipKind) =>
  `${adminMembershipBasePath(kind)}/new`;

export const isAdminMembershipKind = (
  value: string | null | undefined,
): value is AdminMembershipKind =>
  value === "PRODUCT" ||
  value === "INPUTS" ||
  value === "EQUIPMENT" ||
  value === "SERVICE";

export const isGoodsMembershipKind = (
  kind: AdminMembershipKind,
): kind is Exclude<AdminMembershipKind, "SERVICE"> => kind !== "SERVICE";
