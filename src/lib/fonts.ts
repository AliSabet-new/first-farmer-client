import LocalFont from "next/font/local";

export const snapp = LocalFont({
  src: [
    {
      path: "../../public/fonts/snapp/snapp.woff2",
    },
  ],
});

export const kalameh = LocalFont({
  src: [
    {
      path: "../../public/fonts/kalameh/KalamehWebFaNum-Regular.woff",
      weight: "400",
    },
    {
      path: "../../public/fonts/kalameh/KalamehWebFaNum-Medium.woff",
      weight: "500",
    },
    {
      path: "../../public/fonts/kalameh/KalamehWebFaNum-SemiBold.woff",
      weight: "600",
    },
    {
      path: "../../public/fonts/kalameh/KalamehWebFaNum-Bold.woff",
      weight: "700",
    },
  ],
  variable: "--font-kalameh",
});


export const iransans = LocalFont({
  src: [
    {
      path: "../../public/fonts/IranSansX-Pro/IRANSansXFaNum-Regular.ttf",
      weight: "400",
    },
    {
      path: "../../public/fonts/IranSansX-Pro/IRANSansXFaNum-Bold.ttf",
      weight: "700",
    },
    {
      path: "../../public/fonts/IranSansX-Pro/IRANSansXFaNum-Medium.ttf",
      weight: "500",
    },
  ],
});
