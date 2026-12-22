const LISTING_REVIEW_RESOURCES = new Set([
  "owner-products",
  "classified-listings",
  "product-supply/listings",
  "inputs-supply/listings",
  "equipment-supply/listings",
]);

const BUSINESS_KINDS = new Set(["PRODUCT", "INPUTS", "EQUIPMENT"]);

const isPositiveId = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

const isNonEmptyString = (value: unknown) =>
  typeof value === "string" && value.trim().length > 0;

/**
 * Public detail (and supporting) query keys that may live in IndexedDB.
 * Auth, admin, chat, profile, and job keys stay out.
 */
export const isDurablePublicQueryKey = (queryKey: readonly unknown[]) => {
  const root = queryKey[0];

  if (root === "ad-detail" || root === "product-detail") {
    return queryKey.length === 2 && isPositiveId(queryKey[1]);
  }

  if (root === "similar-ads" || root === "similar-products") {
    return queryKey.length === 2 && isPositiveId(queryKey[1]);
  }

  if (root === "categories") {
    return queryKey.length === 3 && queryKey[2] === "tree";
  }

  if (typeof root === "string" && LISTING_REVIEW_RESOURCES.has(root)) {
    return (
      queryKey.length === 3 &&
      isPositiveId(queryKey[1]) &&
      queryKey[2] === "reviews"
    );
  }

  if (root === "blog") {
    if (queryKey[1] === "post") {
      return queryKey.length === 3 && isPositiveId(queryKey[2]);
    }
    if (queryKey[1] === "podcast-group") {
      return (
        queryKey.length === 3 &&
        isNonEmptyString(queryKey[2]) &&
        queryKey[2] !== "none"
      );
    }
    if (queryKey[1] === "recommended") {
      return queryKey.length === 4;
    }
    return false;
  }

  if (root === "articles") {
    return (
      queryKey.length === 3 &&
      isPositiveId(queryKey[1]) &&
      queryKey[2] === "detail"
    );
  }

  if (root === "events") {
    return (
      queryKey.length === 3 &&
      isPositiveId(queryKey[1]) &&
      queryKey[2] === "detail"
    );
  }

  if (root === "supplier-listings") {
    return (
      queryKey.length === 5 &&
      queryKey[1] === "detail" &&
      typeof queryKey[2] === "string" &&
      BUSINESS_KINDS.has(queryKey[2]) &&
      isPositiveId(queryKey[3]) &&
      isNonEmptyString(queryKey[4])
    );
  }

  if (root === "business") {
    if (queryKey.length === 3 && BUSINESS_KINDS.has(String(queryKey[1]))) {
      return isNonEmptyString(queryKey[2]);
    }
    if (queryKey[1] === "products") return queryKey.length === 4;
    if (queryKey[1] === "equipment" || queryKey[1] === "reviews") {
      return queryKey.length === 3 && isPositiveId(queryKey[2]);
    }
    if (queryKey[1] === "supplier-products") {
      return queryKey.length >= 3 && isPositiveId(queryKey[2]);
    }
    return false;
  }

  if (root === "service-providers") {
    if (queryKey[1] === "detail") {
      return queryKey.length === 3 && isNonEmptyString(queryKey[2]);
    }
    if (queryKey[1] === "detail-id") {
      return queryKey.length === 3 && isPositiveId(queryKey[2]);
    }
    if (queryKey.length === 3 && queryKey[2] === "reviews") {
      return isNonEmptyString(queryKey[1]);
    }
    return false;
  }

  if (root === "equipment") {
    return (
      queryKey.length === 3 &&
      queryKey[1] === "detail" &&
      isPositiveId(queryKey[2])
    );
  }

  if (root === "users") {
    return (
      queryKey.length === 3 &&
      queryKey[1] === "public" &&
      isPositiveId(queryKey[2])
    );
  }

  if (root === "locations") {
    if (queryKey[1] === "provinces") return queryKey.length === 2;
    if (queryKey[1] === "cities") {
      return queryKey.length === 3 && isPositiveId(queryKey[2]);
    }
    return false;
  }

  return false;
};

export const DURABLE_PUBLIC_QUERY_DEFAULTS = {
  gcTime: Infinity,
  refetchOnMount: "always" as const,
  refetchOnWindowFocus: false,
};
