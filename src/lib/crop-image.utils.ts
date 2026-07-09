import type { Area } from "react-easy-crop";

const createImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (error) => reject(error));
    image.setAttribute("crossOrigin", "anonymous");
    image.src = url;
  });

export const getCroppedFile = async (
  imageSrc: string,
  crop: Area,
  fileName: string,
  options?: {
    maxSize?: number;
    quality?: number;
  },
): Promise<File> => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Crop context is unavailable.");
  }

  const maxSize = options?.maxSize ?? 0;
  const shouldResize = maxSize > 0 && (crop.width > maxSize || crop.height > maxSize);
  const resizeRatio = shouldResize ? Math.min(maxSize / crop.width, maxSize / crop.height) : 1;
  const targetWidth = Math.max(1, Math.round(crop.width * resizeRatio));
  const targetHeight = Math.max(1, Math.round(crop.height * resizeRatio));

  canvas.width = targetWidth;
  canvas.height = targetHeight;

  ctx.drawImage(
    image,
    crop.x,
    crop.y,
    targetWidth,
    targetHeight,
    0,
    0,
    crop.width,
    crop.height,
  );

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (!result) {
          reject(new Error("Failed to create image blob."));
          return;
        }
        resolve(result);
      },
      "image/jpeg",
      options?.quality ?? 0.92,
    );
  });

  return new File([blob], fileName.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
};
