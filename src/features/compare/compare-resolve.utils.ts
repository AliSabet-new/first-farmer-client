import type { CompareResolve } from "@/features/compare/api/compare.types";

/** Map resolve API result to a Next.js path (or null for empty). */
export function pathForCompareResolve(result: CompareResolve): string | null {
  switch (result.destination) {
    case "pulse": {
      const hit = result.marketHits[0];
      if (hit) return hit.href;
      if (result.primaryTrackedItemId) {
        return `/compare/${result.primaryTrackedItemId}`;
      }
      return null;
    }
    case "picker":
      return `/compare/search?q=${encodeURIComponent(result.q)}`;
    case "marketplace":
      return `/compare/explore?q=${encodeURIComponent(result.q)}`;
    case "empty":
    default:
      return null;
  }
}
