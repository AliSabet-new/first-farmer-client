import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="mx-auto min-h-screen w-full max-w-md">{children}</div>
      <MobileTabBarWithSuspense />
    </>
  );
}
