import { Image } from "@/components/app-image";
import {
  ANDROID_APK_URL,
  DOWNLOAD_APP_META,
  DOWNLOAD_HERO_IMAGE,
} from "@/features/download/download.config";

const AndroidMark = () => (
  <svg className="size-8 shrink-0 fill-current text-white" viewBox="0 0 24 24" aria-hidden>
    <path d="M6 18c0 .55.45 1 1 1h1v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h2v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h1c.55 0 1-.45 1-1V8H6v10zM3.5 8C2.67 8 2 8.67 2 9.5v6c0 .83.67 1.5 1.5 1.5S5 16.33 5 15.5v-6C5 8.67 4.33 8 3.5 8zm17 0c-.83 0-1.5.67-1.5 1.5v6c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-6c0-.83-.67-1.5-1.5-1.5zm-4.97-4.84l1.3-1.3c.2-.2.2-.51 0-.71-.2-.2-.51-.2-.71 0l-1.48 1.48C13.85 2.23 12.95 2 12 2c-.96 0-1.86.23-2.66.63L7.85 1.15c-.2-.2-.51-.2-.71 0-.2.2-.2.51 0 .71l1.31 1.31C6.73 4.26 5.54 5.98 5.27 8h13.46c-.27-2.02-1.46-3.74-3.2-4.84zM9 6c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm6 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z" />
  </svg>
);

const LOGO_MARK_PATHS = [
  "M317.19,146.89c-9.34,15.06-14.81,31.71-17.96,48.26-1.73,9.1-9.71,15.66-18.97,15.66h-59.67c1.58-14.12,5.95-31.08,12.58-47.23,4.16-10.13,14.09-16.69,25.04-16.69h58.99Z",
  "M421.82,146.89c-9.32,15.08-14.79,31.73-17.94,48.26-1.73,9.1-9.71,15.66-18.97,15.66h-59.68c1.58-14.12,5.95-31.09,12.6-47.24,4.16-10.12,14.09-16.68,25.03-16.68h58.95Z",
  "M212.53,146.89c-9.34,15.06-14.81,31.71-17.96,48.26-1.73,9.1-9.71,15.66-18.97,15.66h-59.67c1.58-14.12,5.95-31.08,12.58-47.23,4.16-10.13,14.09-16.69,25.04-16.69h58.99Z",
  "M93.93,312.98c10.54,0,19.13-8.43,19.33-18.97l.92-48.13h56.35c10.68,0,19.34,8.66,19.34,19.34v47.76h9.63c10.68,0,19.34-8.66,19.34-19.34v-47.76h56.96c10.68,0,19.34,8.66,19.34,19.34v47.76h9.02c10.68,0,19.34-8.66,19.34-19.34v-47.76h57.38c10.68,0,19.34,8.66,19.34,19.34v53.46c-1,27.32-23.7,46.43-51.07,46.43h-54.69v-27.73c0-5.64-1.83-6.02-4.14-.87-7.87,17.51-25.97,28.6-46.93,28.6h-54.69v-27.3c0-5.7-1.79-6.05-4.15-.86-7.89,17.38-26.09,28.16-46.92,28.16h-43.68v-52.13Z",
] as const;

const LogoMark = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x}, ${y}) scale(0.085)`}>
    {LOGO_MARK_PATHS.map((d) => (
      <path key={`${x}-${d.slice(1, 8)}`} d={d} />
    ))}
  </g>
);

const DownloadMark = () => (
  <svg className="size-5 text-white" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path d="M12 3v11m0 0l4-4m-4 4l-4-4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4 14.5v2a3.5 3.5 0 003.5 3.5h9a3.5 3.5 0 003.5-3.5v-2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const DownloadHero = () => (
  <>
    <section className="relative block w-full overflow-hidden">
      <div className="relative flex w-full flex-col items-center justify-center overflow-hidden bg-linear-to-b from-[#f8f9f6] via-[#f3f6f2] to-[#eef4ed] px-4 py-4">
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 h-full w-full text-[#0a4d26] opacity-[0.08] select-none"
          fill="none"
        >
          <defs>
            <pattern id="aval-official-pattern" width="130" height="110" patternUnits="userSpaceOnUse">
              <g fill="currentColor">
                <LogoMark x={25} y={12} />
                <text
                  x="47"
                  y="55"
                  fill="currentColor"
                  fontSize="8"
                  fontWeight="800"
                  textAnchor="middle"
                  letterSpacing="0.01em"
                >
                  اول کشاورز
                </text>
                <LogoMark x={90} y={66} />
                <text
                  x="112"
                  y="109"
                  fill="currentColor"
                  fontSize="8"
                  fontWeight="800"
                  textAnchor="middle"
                  letterSpacing="0.01em"
                >
                  اول کشاورز
                </text>
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#aval-official-pattern)" />
        </svg>
        <div aria-hidden className="pointer-events-none absolute -top-12 -right-12 z-0 size-48 rounded-full bg-emerald-100/60 blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute bottom-0 -left-12 z-0 size-48 rounded-full bg-amber-100/50 blur-2xl" />

        <div className="relative z-10 aspect-[9/18.5] w-[150px] rounded-[30px] border-[3px] border-slate-800/90 bg-slate-900 p-1.5 shadow-[0_22px_45px_-8px_rgba(10,40,20,0.28),0_12px_24px_-6px_rgba(0,0,0,0.18)]">
          <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[24px] bg-white">
            <div className="absolute top-1.5 left-1/2 z-30 flex h-2.5 w-12 -translate-x-1/2 items-center justify-end gap-1 rounded-full bg-black px-1">
              <span className="size-1 rounded-full bg-[#111e16]" />
              <span className="size-1 rounded-full bg-[#0a160e]" />
            </div>
            <Image
              src={DOWNLOAD_HERO_IMAGE}
              alt="نمای صفحه اصلی اپلیکیشن اول‌کشاورز"
              fill
              sizes="150px"
              aboveFold
              className="pointer-events-none z-10 object-cover object-top select-none"
            />
            <div className="pointer-events-none absolute inset-0 z-20 bg-linear-to-tr from-transparent via-white/10 to-white/25" />
          </div>
        </div>
        <div aria-hidden className="z-0 mt-2 h-2.5 w-32 rounded-full bg-slate-900/15 blur-md" />
      </div>
    </section>

    <section className="space-y-4 px-4 text-center">
      <div className="space-y-1.5">
        <h2 className="text-xl font-black tracking-tight text-[#0a4d26]">دانلود اپلیکیشن اول‌کشاورز</h2>
        <p className="mx-auto max-w-[340px] text-xs leading-relaxed font-medium text-slate-600">
          برای دسترسی سریع‌تر و آسان‌تر، برنامه را نصب کنید
        </p>
      </div>

      <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-slate-200/70 bg-slate-100/80 px-3 py-1 text-[11px] font-semibold text-slate-600">
        <span>{DOWNLOAD_APP_META.version}</span>
        <span className="text-slate-300">•</span>
        <span>{DOWNLOAD_APP_META.size}</span>
        <span className="text-slate-300">•</span>
        <span className="rounded-full border border-amber-300/80 bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
          {DOWNLOAD_APP_META.price}
        </span>
      </div>

      <a
        href={ANDROID_APK_URL}
        download
        rel="noopener noreferrer"
        className="flex w-full items-center justify-between rounded-2xl bg-linear-to-r from-[#076b36] via-[#008c45] to-[#00a651] p-3.5 text-white shadow-[0_8px_25px_-4px_rgba(0,140,69,0.35)] transition active:scale-[0.98]"
      >
        <span className="flex items-center gap-3 text-right">
          <AndroidMark />
          <span>
            <span className="block text-sm leading-tight font-extrabold">دانلود مستقیم اندروید</span>
            <span className="mt-0.5 block text-[11px] font-normal text-emerald-100">فایل رسمی APK با تاییدیه امنیتی</span>
          </span>
        </span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/20">
          <DownloadMark />
        </span>
      </a>
    </section>
  </>
);
