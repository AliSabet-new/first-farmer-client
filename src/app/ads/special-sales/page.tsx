import { AppHeaderWithSuspense } from "@/components/app-header";
import { AdsSpecialSalesPage } from "@/features/ads";

export default function AdsSpecialSalesRoutePage() {
  return (
    <>
      <AppHeaderWithSuspense leadingType="back" backHref="/ads" />
      <main className="pt-16">
        <AdsSpecialSalesPage />
      </main>
    </>
  );
}
