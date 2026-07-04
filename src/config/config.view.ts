import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  themeColor: "#17a561",
};

export const metadata: Metadata = {
  title: "اول‌کشاورز",
  description: "اول‌کشاورز، پلتفرمی برای امروز، راه‌کاری برای آینده",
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
};
