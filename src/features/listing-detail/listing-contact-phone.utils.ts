type ContactPhoneSource = {
  phone?: string | null;
  contactPhone?: string | null;
  owner?: { phone?: string | null } | null;
  sellerBusiness?: { contactPhone?: string | null } | null;
};

/** First non-empty trimmed phone from listing, owner profile, or business contact. */
export function resolveListingContactPhone(source: ContactPhoneSource): string | null {
  const candidates = [
    source.phone,
    source.contactPhone,
    source.owner?.phone,
    source.sellerBusiness?.contactPhone,
  ];

  for (const raw of candidates) {
    if (raw == null) continue;
    const trimmed = String(raw).trim();
    if (trimmed) return trimmed;
  }

  return null;
}
