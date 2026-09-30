"use client";

import { Link } from "@/components/link";
import { InfoLinkRow } from "@/features/info-pages/components/info-link-row.view";
import { InfoPageShell } from "@/features/info-pages/components/info-page-shell.view";
import { getHintHubHref, HINT_HUB_ITEMS } from "@/features/hints/hints.config";

export const HintsHubPageView = () => {
  return (
    <InfoPageShell
      title="راهنمای اول‌کشاورز"
      backHref="/"
      contentClassName="space-y-5 px-3 py-4"
    >
      <p className="px-1 text-sm font-medium leading-7 text-muted-foreground">
        در این بخش می‌توانید راهنمای ثبت محصول و آگهی، عضویت تأمین‌کننده و خدمات‌دهنده،
        درخواست تأمین و خدمت، و استعلام قیمت را ببینید.
      </p>

      <div className="flex flex-col gap-2">
        {HINT_HUB_ITEMS.map((item) => (
          <InfoLinkRow
            key={item.slug}
            href={getHintHubHref(item.slug)}
            order={item.order}
            title={item.title}
            variant="flat"
          />
        ))}
      </div>

      <p className="px-1 text-center text-sm leading-7 text-muted-foreground">
        هنوز سوالی دارید؟{" "}
        <Link href="/contact" className="font-semibold text-primary hover:underline">
          با پشتیبانی تماس بگیرید
        </Link>
      </p>
    </InfoPageShell>
  );
};
