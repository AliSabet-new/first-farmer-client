import type { SearchResultItem as SearchResultItemType } from "@/hooks/use-search-list/types";

export interface SearchResultItemProps {
  item: SearchResultItemType;
  onNavigate?: () => void;
}
