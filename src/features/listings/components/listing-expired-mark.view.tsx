import { cn } from "@/lib/utils";

/** Red «منقضی» mark. Shown only after the admin listing-expiry window. */
export const ListingExpiredBadge = ({ className }: { className?: string }) => (
  <span
    className={cn(
      "z-10 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white",
      className,
    )}
  >
    منقضی
  </span>
);

export const ListingExpiredNotice = ({ kind }: { kind: "ad" | "product" }) => (
  <div className="mb-3 w-full rounded-lg border border-red-200 bg-red-50 p-4">
    <p className="text-center text-xs font-semibold text-red-800">
      {kind === "ad" ? "این آگهی منقضی شده است" : "این محصول منقضی شده است"}
    </p>
  </div>
);
