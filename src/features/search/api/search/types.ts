export interface SearchFile {
  title: string;
  address: string;
}

export interface SearchLocation {
  name: string;
}

export interface SearchAd {
  id: number | string;
  title: string;
  price: number | string | null;
  off_percentage: number | null;
  files?: SearchFile[];
  province?: SearchLocation;
  city?: SearchLocation;
  formatted_address?: string | null;
  published_at?: string | null;
}

export interface SearchProperty {
  id: number | string;
  name: string;
  user_defined_category: number | string | null;
  files?: SearchFile[];
  province?: SearchLocation;
  city?: SearchLocation;
  published_at?: string | null;
}

export interface SearchListResponse {
  status?: string;
  data: {
    ads: SearchAd[];
    properties: SearchProperty[];
  };
}

export type SearchFilter = "all" | "ads" | "properties";

export interface SearchResultItem {
  type: "ad" | "property";
  id: number | string;
  title: string;
  price: number | string | null;
  off_percentage: number | null;
  files?: SearchFile[];
  province?: SearchLocation;
  city?: SearchLocation;
  formatted_address?: string | null;
  published_at?: string | null;
}

