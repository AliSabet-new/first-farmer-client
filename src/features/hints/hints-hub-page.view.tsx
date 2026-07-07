"use client";

import { Link } from "@/components/link";
import { InfoLinkRow } from "@/features/info-pages/components/info-link-row.view";
import { InfoPageShell } from "@/features/info-pages/components/info-page-shell.view";
import { getHintHubHref, HINT_HUB_ITEMS } from "@/features/hints/hints.config";

export const HintsHubPageView = () => {
  return (
    <InfoPageShell
      title="راهنمای اول‌کشاورز"
      subtitle="آموزش استفاده از بخش‌های مختلف"
      backHref="/services"
    >
      <p className="rounded-2xl border border-border bg-card px-4 py-3 text-sm leading-7 text-muted-foreground">
        در این بخش می‌توانید راهنمای ثبت، جستجو، مدیریت و ویرایش محصول و آگهی را
        ببینید.
      </p>

      <div className="space-y-2">
        {HINT_HUB_ITEMS.map((item) => (
          <InfoLinkRow
            key={item.slug}
            href={getHintHubHref(item.slug)}
            order={item.order}
            title={item.title}
          />
        ))}
      </div>

      <div className="rounded-2xl border border-primary/15 bg-primary/5 p-4 text-sm leading-7 text-foreground">
        هنوز سوالی دارید؟{" "}
        <Link href="/contact" className="font-semibold text-primary underline-offset-4 hover:underline">
          با پشتیبانی تماس بگیرید
        </Link>
      </div>
    </InfoPageShell>
  );
};
