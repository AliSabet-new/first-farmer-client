export interface SearchStoreState {
  query: string;
  setQuery: (query: string) => void;
  clearQuery: () => void;
}
