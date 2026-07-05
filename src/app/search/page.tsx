import { Suspense } from "react";

import { SearchPageView } from "@/features/search/search-page.view";

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchPageView />
    </Suspense>
  );
}
