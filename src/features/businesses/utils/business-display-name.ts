import type { BusinessProfile } from "@/features/businesses/types";

type LooseBusiness = Omit<Partial<BusinessProfile>, "products"> &
  Record<string, unknown> & {
    specialtyProfile?: {
      shared?: Record<string, unknown>;
    } | null;
  };

const asTrimmedString = (value: unknown) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

export const resolveBusinessDisplayName = (business?: LooseBusiness | null) => {
  if (!business) return "کسب‌وکار";

  return (
    asTrimmedString(business.displayName) ??
    asTrimmedString(business.businessName) ??
    asTrimmedString(business.publicName) ??
    asTrimmedString(business.tradeName) ??
    asTrimmedString(business.specialtyProfile?.shared?.displayName) ??
    asTrimmedString(business.specialtyProfile?.shared?.businessName) ??
    asTrimmedString(business.name) ??
    "کسب‌وکار"
  );
};
