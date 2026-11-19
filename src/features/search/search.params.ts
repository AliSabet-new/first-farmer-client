import {
  createSerializer,
  parseAsString,
  parseAsStringEnum,
} from "nuqs";

import type { SearchFilter } from "@/features/search/api/search-list/types";

export const SEARCH_QUERY_PARAM = "q" as const;
export const SEARCH_SCOPE_PARAM = "scope" as const;
export const SEARCH_FORCE_ORIGINAL_PARAM = "forceOriginal" as const;

export const SEARCH_SCOPE_VALUES = ["all", "properties", "ads"] as const satisfies readonly SearchFilter[];

export const searchPageSearchParams = {
  q: parseAsString.withDefault(""),
  scope: parseAsStringEnum([...SEARCH_SCOPE_VALUES]),
};

export const serializeSearchPage = createSerializer(searchPageSearchParams);
