/**
 * Canonical home banner size — must match server `IMAGE_SIZES.LANDING_BANNER`.
 * Upload at this size (or any 2:1 image); server crops/resizes to these pixels.
 */
export const LANDING_BANNER_UPLOAD = {
  width: 1200,
  height: 600,
  aspectRatio: "2 / 1",
  aspectLabel: "2:1",
  mimeHint: "JPG / PNG / WEBP",
  hintFa: "ابعاد استاندارد: ۱۲۰۰ × ۶۰۰ پیکسل (نسبت ۲ به ۱)",
  detailFa:
    "تصویر را با نسبت ۲:۱ طراحی کنید. سرور هنگام آپلود به ۱۲۰۰×۶۰۰ برش می‌دهد تا در اسلایدر کامل پر شود.",
} as const;
