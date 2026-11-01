import { ANDROID_APK_URL } from "@/features/download/download.config";

const APP_NAME = "اول‌کشاورز";

/** Share text: brand, title, article link, then the direct app download link. */
export const buildBlogShareMessage = (title: string, pageUrl: string) => {
  return [
    `${APP_NAME} :`,
    title.trim(),
    "متن کامل:",
    pageUrl,
    "",
    `دانلود اپلیکیشن ${APP_NAME} از لینک زیر:`,
    ANDROID_APK_URL,
  ].join("\n");
};
