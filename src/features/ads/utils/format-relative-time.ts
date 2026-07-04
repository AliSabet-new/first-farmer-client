export const formatRelativeListingTime = (value?: string | null): string => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const now = Date.now();
  const diffMs = now - date.getTime();
  const minutes = diffMs / (60 * 1000);
  const hours = diffMs / (60 * 60 * 1000);
  const days = diffMs / (24 * 60 * 60 * 1000);

  if (minutes <= 5) return "لحظاتی پیش";
  if (minutes <= 15) return "دقایقی پیش";
  if (minutes < 60) return `${Math.floor(minutes)} دقیقه پیش`;
  if (hours < 6) return `${Math.floor(hours)} ساعت پیش`;
  if (hours < 24) return "امروز";
  if (hours < 48) return "دیروز";
  return `${Math.floor(days)} روز پیش`;
};

export const shouldShowListingTime = (value?: string | null): boolean => {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  const days = (Date.now() - date.getTime()) / (24 * 60 * 60 * 1000);
  return days <= 30;
};
