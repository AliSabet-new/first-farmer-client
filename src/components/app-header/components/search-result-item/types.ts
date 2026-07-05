import type { SearchResultItem as SearchResultItemType } from "@/features/search/api/search-list/types";

export interface SearchResultItemProps {
  item: SearchResultItemType;
  onNavigate?: () => void;
  imageSize?: "md" | "lg";
}
