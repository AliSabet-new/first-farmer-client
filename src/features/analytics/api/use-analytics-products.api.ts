"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type { CityOption, ProvinceOption } from "@/features/ads/api/classified-feed.types";
import type { ProductFeedApiItem, ProductFeedApiResponse } from "@/features/products/api/product-feed.types";
import { parseWeightKg } from "@/features/analytics/analytics.utils";
import type { AnalyticsProduct } from "@/features/analytics/analytics.types";

const PAGE_LIMIT = 50;

type ProvincesApiResponse = {
  data: ProvinceOption[];
};

type CitiesApiResponse = {
  data: CityOption[];
};

type CityLocationIndex = Map<
  number,
  { provinceId: number; cityName: string; provinceName: string }
>;

const fetchCityLocationIndex = async (): Promise<CityLocationIndex> => {
  const provincesResponse = await apiRequest<undefined, ProvincesApiResponse>(
    `${API_URL}/locations/provinces`,
    "GET",
  );
  const provinces = provincesResponse.data ?? [];

  const cityGroups = await Promise.all(
    provinces.map(async (province) => {
      const citiesResponse = await apiRequest<undefined, CitiesApiResponse>(
        `${API_URL}/locations/cities?provinceId=${province.id}`,
        "GET",
      );

      return (citiesResponse.data ?? []).map(
        (city) =>
          [
            city.id,
            {
              provinceId: province.id,
              cityName: city.name,
              provinceName: province.name,
            },
          ] as const,
      );
    }),
  );

  return new Map(cityGroups.flat());
};

const toAnalyticsProduct = (
  item: ProductFeedApiItem,
  locationIndex: CityLocationIndex,
): AnalyticsProduct => {
  const location = item.cityId != null ? locationIndex.get(item.cityId) : undefined;

  return {
    id: item.id,
    categoryId: item.categoryId,
    categoryName: item.categoryName,
    provinceId: location?.provinceId ?? null,
    provinceName: location?.provinceName ?? item.provinceName,
    cityId: item.cityId ?? null,
    cityName: location?.cityName ?? item.cityName,
    weightKg: parseWeightKg(item.weight),
  };
};

const fetchAnalyticsPage = async (page: number) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_LIMIT),
    sort: "newest",
  });

  const response = await apiRequest<undefined, ProductFeedApiResponse>(
    `${API_URL}/owner-products?${params.toString()}`,
    "GET",
  );

  return {
    items: response.data?.data ?? [],
    hasNextPage: response.data?.pagination?.hasNextPage ?? false,
  };
};

const fetchAllAnalyticsProducts = async (): Promise<AnalyticsProduct[]> => {
  if (!API_URL) return [];

  const allItems: ProductFeedApiItem[] = [];
  let page = 0;
  let hasNextPage = true;

  while (hasNextPage) {
    const result = await fetchAnalyticsPage(page);
    allItems.push(...result.items);
    hasNextPage = result.hasNextPage;
    page += 1;
  }

  const locationIndex = await fetchCityLocationIndex();
  return allItems.map((item) => toAnalyticsProduct(item, locationIndex));
};

export const useAnalyticsProducts = () => {
  return useQuery({
    queryKey: ["analytics", "owner-products"],
    queryFn: fetchAllAnalyticsProducts,
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
  });
};
