import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  themeColor: "#17a561",
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

const appOrigin =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://avalkeshavarz.ir";

export const metadata: Metadata = {
  metadataBase: new URL(appOrigin),
  applicationName: "اول‌کشاورز",
  title: "اول‌کشاورز",
  description:
    "اول کشاورز؛ بازار آنلاین و تخصصی کشاورزی ایران برای خرید و فروش محصولات، آگهی‌ها، تأمین‌کنندگان، خدمات کشاورزی و مشاهده قیمت روز بازار.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/192.png", sizes: "192x192", type: "image/png" },
      { url: "/512.png", sizes: "512x512", type: "image/png" },
      { url: "/1024.png", sizes: "1024x1024", type: "image/png" },
    ],
    apple: [{ url: "/192.png", sizes: "192x192", type: "image/png" }],
    shortcut: "/192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "اول‌کشاورز",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName: "اول‌کشاورز",
    locale: "fa_IR",
    title: "اول‌کشاورز",
    description:
      "اول کشاورز؛ بازار آنلاین و تخصصی کشاورزی ایران برای خرید و فروش محصولات، آگهی‌ها، تأمین‌کنندگان، خدمات کشاورزی و مشاهده قیمت روز بازار.",
    images: [{ url: "/512.png", width: 512, height: 512, alt: "اول‌کشاورز" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "اول‌کشاورز",
    description:
      "اول کشاورز؛ بازار آنلاین و تخصصی کشاورزی ایران برای خرید و فروش محصولات، آگهی‌ها، تأمین‌کنندگان، خدمات کشاورزی و مشاهده قیمت روز بازار.",
    images: ["/512.png"],
  },
};
