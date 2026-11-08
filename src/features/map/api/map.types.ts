export type MapMarkerKind = "product" | "ad";

export type MapMarkerItem = {
  id: number;
  kind: MapMarkerKind;
  title: string;
  price: string | number | null;
  coverImage: string | null;
  cityName: string | null;
  provinceName: string | null;
  locationLabel: string | null;
  address: string | null;
  district: string | null;
  latitude: number;
  longitude: number;
  href: string;
  weight?: string | number | null;
  weightUnit?: string | null;
  weightLabel?: string | null;
  processStatus?: string | null;
  processStatusLabel?: string | null;
  harvestedAt?: string | null;
  preSaleDays?: number | null;
  harvestWindowDays?: number | null;
  isNegotiable?: boolean | null;
  publishedAt?: string | null;
  createdAt?: string | null;
};

export type MapMarkersApiResponse = {
  status: string;
  message: string;
  data: {
    items: MapMarkerItem[];
    counts: {
      products: number;
      ads: number;
      total: number;
    };
  };
};

export type MapLayerId = "products" | "ads";

/** Basemap IDs: avalkeshavarz-4 core (`default`/`satellite`/`standard`/`openstreet`) + extras. */
export type MapBaseStyleId =
  | "default"
  | "satellite"
  | "standard"
  | "openstreet"
  | "light"
  | "dark"
  | "terrain"
  | "outdoors";
