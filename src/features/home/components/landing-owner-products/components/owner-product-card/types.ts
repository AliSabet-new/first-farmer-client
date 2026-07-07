import type { LandingOwnerProductItem } from "@/features/home/components/landing-owner-products/api/landing-owner-products.types";

export type OwnerProductCardProps = {
  item: LandingOwnerProductItem;
  priority?: boolean;
};
