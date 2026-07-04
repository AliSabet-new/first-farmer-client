export interface LandingBannerApiItem {
  id?: string | number;
  image?: string;
  img?: string;
  image_url?: string;
  imagePath?: string;
  banner?: string;
  url?: string;
  link?: string;
  href?: string;
  linkUrl?: string;
  title?: string;
  alt?: string;
}

export interface LandingBannersApiResponse {
  status: string;
  message: string;
  data: {
    items: LandingBannerApiItem[];
  };
}

export interface LandingBannerItem {
  id: string;
  imageUrl: string;
  href?: string;
  alt: string;
}
