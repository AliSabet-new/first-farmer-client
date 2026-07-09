export const formatVideoDuration = (durationSec?: number | null) => {
  if (durationSec == null || durationSec <= 0) return null;

  const total = Math.round(durationSec);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

export const formatVideoTagLine = (tags?: { name: string }[]) => {
  if (!tags?.length) return null;
  return tags.map((tag) => tag.name).join(" · ");
};
