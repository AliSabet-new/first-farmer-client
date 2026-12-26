"use client";

import { LandingBanner } from "@/features/home/components/landing-banner";
import { LandingBootstrapEffects } from "@/features/home/components/landing-bootstrap-effects";
import { LandingBelowFoldRailLazy } from "@/features/home/components/landing-below-fold-rail/landing-below-fold-rail-lazy.view";
import { LandingKnowledge } from "@/features/home/components/landing-knowledge";
import { LandingNewestSuppliers } from "@/features/home/components/landing-newest-suppliers";
import { LandingOwnerProductsSlot } from "@/features/home/components/landing-owner-products-slot";
import { LandingPopup } from "@/features/home/components/landing-popup";
import { LandingServices } from "@/features/home/components/landing-services";
import { LandingTop } from "@/features/home/components/landing-top";

/**
 * Same landing composition as `/`, but fully client-driven so IndexedDB
 * can seed React Query before the first content paint.
 */
export const LandingMobilePageContent = () => {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-1 pt-14 pb-16">
      <LandingBootstrapEffects />
      <LandingPopup />
      <LandingTop />
      <LandingBanner />
      <LandingServices />
      <LandingOwnerProductsSlot />
      <LandingNewestSuppliers />
      <LandingKnowledge />
      <LandingBelowFoldRailLazy />
    </main>
  );
};
