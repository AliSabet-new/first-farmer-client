export const DOWNLOAD_HERO_IMAGE = "/download/app-home.jpg";

export const ANDROID_APK_URL =
  process.env.NEXT_PUBLIC_APK_URL?.trim() ||
  "https://meidanapi.avalkeshavarz.ir/public/public/app/avalkeshavarz.apk";

export const DOWNLOAD_APP_META = {
  version: "نسخه ۲.۲.۰",
  size: "حجم: ۱ مگابایت",
  price: "رایگان",
} as const;

export const DOWNLOAD_FEATURES = [
  {
    id: "listings",
    title: "ثبت رایگان محصول و آگهی",
    description:
      "ثبت نامحدود آگهی‌های فروش بدون کارمزد با دسترسی به ابزارهای اختصاصی ارتقا و نردبان.",
    tone: "amber",
  },
  {
    id: "chat",
    title: "ارتباط با خریداران و تأمین‌کنندگان",
    description: "گفتگوی مستقیم با تأمین‌کنندگان و تجار عمده کشاورزی بدون واسطه و با امنیت بالا.",
    tone: "emerald",
  },
  {
    id: "prices",
    title: "مشاهده قیمت روز محصولات",
    description: "استعلام آنلاین و لحظه‌ای نرخ بازارهای عمده‌فروشی کشور جهت خرید و فروش مطمئن‌تر.",
    tone: "amber",
  },
  {
    id: "map",
    title: "مشاهده پراکندگی محصولات کشاورزی",
    description: "مشاهده هوشمند قطب‌های تولید و برداشت انواع محصولات کشاورزی در اقلیم‌های گوناگون.",
    tone: "emerald",
  },
  {
    id: "store",
    title: "فروشگاه اختصاصی تأمین‌کنندگان",
    description: "صفحه فروشگاهی با هویت تأییدشده برای عرضه گسترده و برندسازی تولیدات کشاورزی.",
    tone: "emerald",
  },
] as const;

export const PWA_ANDROID_STEPS = [
  "سایت اول‌کشاورز را در مرورگر Google Chrome باز کنید.",
  "منوی مرورگر (علامت سه نقطه ⋮ در گوشه بالا) را لمس کنید.",
  "گزینه «نصب برنامه» یا «افزودن به صفحه اصلی (Add to Home screen)» را لمس کنید.",
  "تأیید Install را بزنید؛ آیکون برنامه در منوی گوشی قرار می‌گیرد.",
] as const;

export const PWA_IOS_STEPS = [
  "در گوشی آیفون، سایت را از طریق مرورگر اصلی Safari باز کنید.",
  "دکمه اشتراک‌گذاری Share (آیکون مربع همراه با فلش رو به بالا) را در پایین مرورگر بزنید.",
  "صفحه را به پایین بکشید و گزینه Add to Home Screen را انتخاب کنید.",
  "در بالا سمت راست دکمه Add را لمس نمایید تا اپلیکیشن اضافه شود.",
] as const;
