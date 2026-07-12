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

export type MapBaseStyleId =
  | "streets"
  | "light"
  | "dark"
  | "satellite"
  | "terrain"
  | "outdoors";
