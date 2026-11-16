const PHOTOS = {
  tomato: "/greenhouse/tomato.jpg",
  cucumber: "/greenhouse/cucumber.jpg",
  strawberry: "/greenhouse/strawberry.jpg",
} as const;

const ALL = [PHOTOS.tomato, PHOTOS.cucumber, PHOTOS.strawberry];

export function greenhousePhotoForCrop(label: string): string {
  if (label.includes("خیار")) return PHOTOS.cucumber;
  if (label.includes("توت")) return PHOTOS.strawberry;
  if (label.includes("گوجه") || label.includes("فلفل")) return PHOTOS.tomato;
  const index = [...label].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return ALL[index % ALL.length] ?? PHOTOS.tomato;
}

export function greenhouseCoverFor(slug: string, cropHint?: string | null): string {
  if (cropHint) return greenhousePhotoForCrop(cropHint);
  return greenhousePhotoForCrop(slug);
}
