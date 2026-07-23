export const HINT_FEATURE_ICON_NAMES = [
  "search",
  "filters",
  "categories",
  "star",
  "eye",
  "pencil",
  "headphones",
  "trash",
] as const;

export type HintFeatureIcon = (typeof HINT_FEATURE_ICON_NAMES)[number];

export type HintHubItem = {
  slug: string;
  order: number;
  title: string;
};

export type HintFeatureBlock = {
  title: string;
  description: string;
  icon: HintFeatureIcon;
  tone?: "default" | "primary" | "secondary" | "warning" | "info";
};

export type HintComparisonBlock = {
  title: string;
  description: string;
  tone: "primary" | "secondary";
  footer?: string;
};

export type HintArticle = {
  slug: string;
  pageTitle: string;
  heading: string;
  intro?: string;
  steps?: string[];
  features?: HintFeatureBlock[];
  comparisons?: HintComparisonBlock[];
  bullets?: string[];
  tags?: string[];
  tip?: {
    title: string;
    description: string;
  };
  linkHref?: string;
  linkLabel?: string;
};

export const HINT_HUB_ITEMS: HintHubItem[] = [
  {
    slug: "register-product",
    order: 1,
    title: "چطور محصول خود را ثبت کنیم؟",
  },
  {
    slug: "register-ad",
    order: 2,
    title: "چطور آگهی خود را ثبت کنیم؟",
  },
  {
    slug: "differences",
    order: 3,
    title: "تفاوت بازار محصولات و آگهی‌ها چیست؟",
  },
  {
    slug: "promotions",
    order: 4,
    title: "راهنمای ارتقاء و افزایش بازدید",
  },
  {
    slug: "search",
    order: 5,
    title: "چگونه محصول یا آگهی مورد نظر را پیدا کنم؟",
  },
  {
    slug: "manage",
    order: 6,
    title: "چطور محصول و آگهی‌های خود را مدیریت کنم؟",
  },
  {
    slug: "edit",
    order: 7,
    title: "چطور آگهی یا محصول خود را ویرایش کنم؟",
  },
];

export const HINT_ARTICLES: Record<string, HintArticle> = {
  "register-product": {
    slug: "register-product",
    pageTitle: "ثبت محصول",
    heading: "راهنمای ثبت محصول در اول‌کشاورز",
    intro:
      "از صفحه اصلی یا بخش محصولات می‌توانید محصول کشاورزی خود را به‌صورت رایگان ثبت کنید.",
    steps: [
      "وارد بخش محصولات شوید یا از دکمه ثبت در نوار پایین استفاده کنید.",
      "گزینه «محصول جدید» را انتخاب کنید.",
      "تصاویر محصول را بارگذاری کنید (حداقل ۱ و حداکثر ۱۰ تصویر).",
      "عنوان، دسته‌بندی، توضیحات و مشخصات محصول را وارد کنید.",
      "قیمت، وزن و تاریخ برداشت را مشخص کنید.",
      "موقعیت مکانی و شماره تماس را ثبت و فرم را ارسال کنید.",
    ],
  },
  "register-ad": {
    slug: "register-ad",
    pageTitle: "ثبت آگهی",
    heading: "راهنمای ثبت آگهی در اول‌کشاورز",
    intro:
      "برای فروش نهاده، ماشین‌آلات، تجهیزات و سایر کالاهای کشاورزی از بخش آگهی‌ها استفاده کنید.",
    steps: [
      "وارد بخش آگهی‌ها شوید یا از دکمه ثبت در نوار پایین استفاده کنید.",
      "گزینه «آگهی جدید» را انتخاب کنید.",
      "تصاویر آگهی را بارگذاری کنید.",
      "عنوان، دسته‌بندی و توضیحات آگهی را وارد کنید.",
      "قیمت و موقعیت مکانی را مشخص کنید.",
      "شماره تماس را ثبت و آگهی را ارسال کنید.",
    ],
  },
  differences: {
    slug: "differences",
    pageTitle: "تفاوت محصول و آگهی",
    heading: "تفاوت بازار محصولات و آگهی‌ها",
    intro: "در اول‌کشاورز دو بخش جداگانه با هدف‌های متفاوت وجود دارد:",
    comparisons: [
      {
        title: "بازار محصولات",
        description:
          "برای معرفی و فروش محصولات زراعی و باغی که در مزرعه تولید می‌شوند. خریداران می‌توانند محصول را روی نقشه ببینند و با فروشنده تماس بگیرند.",
        tone: "primary",
        footer: "مثل یک بازار واقعی سر زمین!",
      },
      {
        title: "بخش آگهی‌ها",
        description:
          "برای فروش نهاده، ماشین‌آلات، تجهیزات و کالاهایی که محصول مزرعه نیستند یا برای معرفی خدمات و کالای نو استفاده می‌شود.",
        tone: "secondary",
        footer: "مثل تابلو اعلانات بین کشاورزان و فروشندگان!",
      },
    ],
    tip: {
      title: "کدام بخش مناسب من است؟",
      description:
        "اگر محصول خودتان را می‌فروشید → بازار محصولات. اگر ابزار، نهاده یا کالای غیرمزرعه‌ای دارید → آگهی‌ها.",
    },
  },
  promotions: {
    slug: "promotions",
    pageTitle: "ارتقاء و بازدید",
    heading: "راهنمای خدمات ویژه برای افزایش بازدید",
    intro:
      "پس از انتشار محصول یا آگهی می‌توانید از امکانات ویژه برای افزایش بازدید استفاده کنید.",
    bullets: [
      "ارتقاء: آگهی یا محصول دوباره به ابتدای لیست برمی‌گردد.",
      "ویژه: با برچسب ویژه در صدر لیست و باکس ویژه نمایش داده می‌شود.",
      "تخفیف: با برچسب تخفیف توجه بیشتری جلب می‌کند.",
      "فوری: با برچسب فوری در ابتدای لیست قرار می‌گیرد.",
    ],
    steps: [
      "از منوی پایین «اول‌کشاورز من» را انتخاب کنید.",
      "وارد «محصولات من» یا «آگهی‌های من» شوید.",
      "آگهی یا محصول مورد نظر را انتخاب کنید.",
      "گزینه «خدمات ویژه» را از پایین صفحه باز کنید.",
      "نوع ارتقاء را انتخاب و پرداخت را انجام دهید.",
    ],
  },
  search: {
    slug: "search",
    pageTitle: "راهنمای جستجو",
    heading: "چگونه محصول یا آگهی مورد نظر را پیدا کنم؟",
    intro: "برای یافتن محصول یا آگهی در اول‌کشاورز چند روش ساده وجود دارد:",
    features: [
      {
        title: "استفاده از نوار جستجو",
        description:
          "نام محصول، رقم، مزرعه یا هر عبارت مرتبط را جستجو کنید تا نتایج مرتبط نمایش داده شوند.",
        icon: "search",
        tone: "info",
      },
      {
        title: "استفاده از فیلترها",
        description:
          "با فیلتر استان، دسته‌بندی، محدوده قیمت و سایر گزینه‌ها نتایج را دقیق‌تر کنید.",
        icon: "filters",
        tone: "primary",
      },
      {
        title: "استفاده از دسته‌بندی",
        description:
          "اگر دسته محصول را می‌دانید، مستقیماً از بخش دسته‌بندی وارد شوید.",
        icon: "categories",
        tone: "secondary",
      },
    ],
    tip: {
      title: "محصول خودتان را ثبت کرده‌اید؟",
      description:
        "عنوان دقیقی که هنگام ثبت وارد کرده‌اید را در جستجو بنویسید تا سریع‌تر پیدا شود.",
    },
    tags: [
      "قبل از برداشت",
      "آماده برداشت",
      "پیش‌فروش",
      "در حال برداشت",
      "برداشت شده",
    ],
  },
  manage: {
    slug: "manage",
    pageTitle: "مدیریت آگهی و محصول",
    heading: "چطور محصول و آگهی‌های خود را مدیریت کنم؟",
    intro:
      "همه محصولات و آگهی‌های ثبت‌شده در بخش «اول‌کشاورز من» قابل مدیریت هستند.",
    steps: [
      "از منوی پایین «اول‌کشاورز من» را انتخاب کنید.",
      "گزینه «محصولات من» یا «آگهی‌های من» را باز کنید.",
      "آگهی یا محصول مورد نظر را انتخاب کنید.",
      "از صفحه مدیریت، عملیات مورد نظر را انجام دهید.",
    ],
    features: [
      {
        title: "خدمات ویژه",
        description: "برای افزایش بازدید و ارتقاء از خدمات ویژه استفاده کنید.",
        icon: "star",
        tone: "warning",
      },
      {
        title: "مشاهده جزئیات",
        description: "نمایش همان اطلاعاتی که سایر کاربران می‌بینند.",
        icon: "eye",
        tone: "info",
      },
      {
        title: "ویرایش",
        description: "تغییر اطلاعات و ارسال مجدد برای بررسی.",
        icon: "pencil",
        tone: "primary",
      },
      {
        title: "تماس با پشتیبان",
        description: "در صورت نیاز با تیم پشتیبانی تماس بگیرید.",
        icon: "headphones",
        tone: "secondary",
      },
      {
        title: "حذف",
        description: "حذف دائمی محصول یا آگهی از سامانه.",
        icon: "trash",
        tone: "warning",
      },
    ],
    linkHref: "/hints/promotions",
    linkLabel: "راهنمای ارتقاء و خدمات ویژه",
  },
  edit: {
    slug: "edit",
    pageTitle: "ویرایش آگهی و محصول",
    heading: "چطور آگهی یا محصول خود را ویرایش کنم؟",
    intro: "پس از ثبت، می‌توانید اطلاعات محصول یا آگهی را به‌روزرسانی کنید.",
    steps: [
      "از منوی پایین «اول‌کشاورز من» را انتخاب کنید.",
      "وارد «محصولات من» یا «آگهی‌های من» شوید.",
      "مورد نظر را انتخاب و گزینه «ویرایش» را بزنید.",
      "تغییرات را اعمال و ذخیره کنید.",
    ],
    bullets: [
      "مشخصات محصول (نوع، رقم، وزن، قیمت)",
      "وضعیت برداشت",
      "تصاویر و توضیحات",
      "اطلاعات تماس و مکان",
    ],
    tip: {
      title: "نکته مهم",
      description:
        "پس از ویرایش، محصول یا آگهی دوباره بررسی می‌شود و در صورت تأیید حداکثر تا ۲ ساعت بعد منتشر می‌گردد.",
    },
  },
};

export const HINT_ARTICLE_ALIASES: Record<string, string> = {
  pay: "promotions",
  diffrents: "differences",
};

export const getHintArticle = (slug: string) => {
  const resolvedSlug = HINT_ARTICLE_ALIASES[slug] ?? slug;
  return HINT_ARTICLES[resolvedSlug] ?? null;
};

export const getHintHubHref = (slug: string) => `/hints/${slug}`;
