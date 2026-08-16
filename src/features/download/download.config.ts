export const DOWNLOAD_HERO_IMAGE = "/download/download-banner.png";

export const ANDROID_APK_URL =
  process.env.NEXT_PUBLIC_APK_URL?.trim() ||
  "https://meidanapi.avalkeshavarz.ir/public/public/app/avalkeshavarz.apk";

export const DOWNLOAD_FEATURES = [
  {
    id: "free",
    title: "رایگان و رسمی",
    description: "نسخه اصلی اپلیکیشن",
  },
  {
    id: "fast",
    title: "نصب سریع",
    description: "حجم کم و عملکرد بالا",
  },
  {
    id: "secure",
    title: "امن و مطمئن",
    description: "بدون تبلیغات مزاحم",
  },
] as const;

export const PWA_IOS_STEPS = [
  "لینک اول‌کشاورز را در Safari باز کنید",
  "دکمه Share (مربع با فلش بالا) را بزنید",
  "گزینه Add to Home Screen را انتخاب کنید",
  "روی Add بزنید",
] as const;

export const PWA_ANDROID_STEPS = [
  "لینک اول‌کشاورز را در Chrome باز کنید",
  "منوی مرورگر (سه نقطه) را باز کنید",
  "Install app یا Add to Home screen را انتخاب کنید",
  "نصب را تأیید کنید",
] as const;
