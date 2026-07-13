export type AboutApiItem = {
  outerImagePath?: string | null;
  title?: string | null;
  subtitle?: string | null;
  body?: string | null;
};

export type AboutApiResponse = {
  data?: {
    item?: AboutApiItem | null;
  };
};

export type AboutItem = {
  outerImageUrl: string | null;
  title: string;
  subtitle: string;
  body: string;
};
