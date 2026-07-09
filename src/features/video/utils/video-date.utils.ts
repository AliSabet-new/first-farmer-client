export const formatRelativeVideoDate = (value?: string | null) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  const diffMs = Date.now() - date.getTime();
  const days = Math.floor(diffMs / 86_400_000);

  if (days <= 0) return "امروز";
  if (days === 1) return "دیروز";
  if (days < 7) return `${days} روز پیش`;
  if (days < 30) return `${Math.floor(days / 7)} هفته پیش`;

  return date.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const formatVideoDate = (value?: string | null) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const getVideoPlaybackUrl = (video: {
  hlsUrl: string | null;
  mp4Url?: string | null;
  playerUrl: string | null;
}) => video.mp4Url || video.hlsUrl || "";

export const getVideoThumbnail = (video: { thumbnailUrl: string | null }) =>
  video.thumbnailUrl || null;
