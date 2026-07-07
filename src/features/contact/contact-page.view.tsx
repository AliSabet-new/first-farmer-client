"use client";

import { AtSign, Clock3, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { SupportChatButton } from "@/components/support-chat-button";
import {
  CONTACT_ADDRESS,
  CONTACT_CHANNELS,
  CONTACT_HOURS,
  CONTACT_INTRO,
  CONTACT_MAP_EMBED_URL,
  CONTACT_PHONE,
  CONTACT_PHONE_DISPLAY,
} from "@/features/contact/contact.config";
import { InfoPageShell } from "@/features/info-pages/components/info-page-shell.view";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";

export const ContactPageView = () => {
  const isAuthenticated = useIsAuthenticated();

  return (
    <InfoPageShell title="تماس با ما" subtitle="پشتیبانی و ارتباط با اول‌کشاورز" backHref="/services">
      <p className="rounded-2xl border border-border bg-card px-4 py-3 text-sm leading-7 text-muted-foreground">
        {CONTACT_INTRO}
      </p>

      <section className="space-y-2">
        {isAuthenticated ? (
          <div className="overflow-hidden rounded-2xl border border-primary/20 bg-primary/5 p-1 shadow-sm">
            <SupportChatButton className="rounded-xl" />
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-2">
          {CONTACT_CHANNELS.map((channel) => {
            const Icon = channel.id === "whatsapp" ? MessageCircle : AtSign;

            return (
              <a
                key={channel.id}
                href={channel.href}
                target={channel.external ? "_blank" : undefined}
                rel={channel.external ? "noopener noreferrer" : undefined}
                className="flex min-h-24 flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:border-primary/25 hover:bg-primary/5"
              >
                <Icon className="size-5 text-primary" />
                <span className="text-sm font-semibold text-foreground">{channel.label}</span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <ContactDetail
          icon={MapPin}
          label="آدرس پستی"
          value={CONTACT_ADDRESS}
        />
        <ContactDetail
          icon={Phone}
          label="شماره تماس پشتیبانی"
          value={CONTACT_PHONE_DISPLAY}
          href={`tel:${CONTACT_PHONE}`}
          valueClassName="text-destructive"
        />
        <ContactDetail icon={Clock3} label="ساعات کاری" value={CONTACT_HOURS} />
        <ContactDetail
          icon={Mail}
          label="ایمیل"
          value="avakeshavarz.official@gmail.com"
          href="mailto:avakeshavarz.official@gmail.com"
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-bold text-foreground">موقعیت روی نقشه</h2>
        </div>
        <div className="aspect-[4/3] w-full">
          <iframe
            src={CONTACT_MAP_EMBED_URL}
            title="موقعیت اول‌کشاورز روی نقشه"
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </section>
    </InfoPageShell>
  );
};

const ContactDetail = ({
  icon: Icon,
  label,
  value,
  href,
  valueClassName,
}: {
  icon: typeof MapPin;
  label: string;
  value: string;
  href?: string;
  valueClassName?: string;
}) => {
  const content = (
    <p className={`text-sm leading-7 text-foreground ${valueClassName ?? ""}`}>{value}</p>
  );

  return (
    <div className="flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-muted-foreground">{label}</p>
        {href ? (
          <a href={href} className="block transition hover:text-primary">
            {content}
          </a>
        ) : (
          content
        )}
      </div>
    </div>
  );
};
