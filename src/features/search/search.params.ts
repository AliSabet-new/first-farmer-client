import { createSerializer, parseAsString } from "nuqs";

export const searchPageSearchParams = {
  q: parseAsString.withDefault(""),
};

export const serializeSearchPage = createSerializer(searchPageSearchParams);

export const SEARCH_QUERY_PARAM = "q" as const;
