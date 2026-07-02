import { create } from "zustand";

import type { SearchStoreState } from "@/store/use-search-store/types";

export const useSearchStore = create<SearchStoreState>((set) => ({
  query: "",
  setQuery: (query) => set({ query }),
  clearQuery: () => set({ query: "" }),
}));
