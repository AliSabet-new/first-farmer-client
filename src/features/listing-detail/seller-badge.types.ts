export type SellerBadge = {
  slug: string;
  label: string;
};

export type SellerBusinessPreview = {
  id: number;
  slug: string;
  name: string | null;
  kind: string;
  trustLevel: number;
  logoPath: string | null;
  contactPhone?: string | null;
  badges: SellerBadge[];
};
