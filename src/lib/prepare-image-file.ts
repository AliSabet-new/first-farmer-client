const JPEG_TYPE = "image/jpeg";
const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.82;
const SKIP_UNDER_BYTES = 400 * 1024;

const IMAGE_NAME_RE = /\.(jpe?g|png|webp|gif|heic|heif|bmp|avif)$/i;

export const isLikelyImageFile = (file: File) => {
  if (file.type.startsWith("image/")) return true;
  return IMAGE_NAME_RE.test(file.name);
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("decode-failed"));
    image.src = src;
  });

const asciiFileName = (name: string) => {
  const base = name.replace(/\.[^.]+$/, "").replace(/[^\w.-]+/g, "-").slice(0, 40);
  return `${base || "image"}.jpg`;
};

/**
 * Normalize chat/listing photos for production uploads:
 * HEIC / huge camera files / empty MIME types often work on localhost
 * and fail behind nginx / Nest validators.
 */
export const prepareImageFile = async (file: File): Promise<File> => {
  if (!isLikelyImageFile(file)) return file;
  if (file.type === JPEG_TYPE && file.size > 0 && file.size <= SKIP_UNDER_BYTES) {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height, 1));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(image, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, JPEG_TYPE, JPEG_QUALITY);
    });
    if (!blob || blob.size === 0) return file;

    return new File([blob], asciiFileName(file.name), { type: JPEG_TYPE });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};
