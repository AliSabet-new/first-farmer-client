import Link from "next/link";

export const dynamic = "force-static";

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#009639] px-6 text-center text-white">
      <h1 className="font-[kalameh] text-3xl font-bold tracking-tight">اول‌کشاورز</h1>
      <p className="max-w-sm text-sm/6 text-white/90">
        اتصال اینترنت برقرار نیست. پس از وصل شدن دوباره تلاش کنید.
      </p>
      <Link
        href="/"
        className="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-[#009639]"
      >
        تلاش مجدد
      </Link>
    </main>
  );
}
