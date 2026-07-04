"use client";

import {
  ChevronLeft,
  Download,
  Handshake,
  HelpCircle,
  Info,
  List,
  Phone,
  X,
} from "lucide-react";

import { Link } from "@/components/link";
import { Button } from "@/components/ui/button";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";

import type { SidebarMenuProps } from "@/components/sidebar-menu/types";

interface SidebarLinkItem {
  href: string;
  label: string;
  icon: typeof Handshake;
  subtitle?: string;
  highlight?: boolean;
}

const GENERAL_MENU_ITEMS: SidebarLinkItem[] = [
  {
    href: "/download",
    label: "دعوت از دوستان",
    subtitle: "لینک دانلود را به اشتراک بگذارید",
    icon: Handshake,
  },
  {
    href: "/hints",
    label: "راهنمای اول کشاورز",
    icon: HelpCircle,
  },
  {
    href: "/download",
    label: "دانلود اپلیکیشن",
    subtitle: "نسخه اندروید",
    icon: Download,
    highlight: true,
  },
];

const SUPPORT_MENU_ITEMS: SidebarLinkItem[] = [
  {
    href: "/setting/contact",
    label: "تماس با پشتیبانی",
    subtitle: "۰۷۱-۳۳۷۰۸۲۱۱",
    icon: Phone,
  },
  {
    href: "/setting/about-us",
    label: "درباره اول کشاورز",
    icon: Info,
  },
  {
    href: "/setting/rules",
    label: "قوانین و شرایط",
    icon: List,
  },
];

export const SidebarMenu = ({ onClose }: SidebarMenuProps) => {
  const isAuthenticated = useIsAuthenticated();

  return (
    <div className="flex h-full flex-col" dir="rtl">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <span className="font-semibold text-foreground">منو</span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label="بستن منو"
        >
          <X className="size-5" />
        </Button>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        <MenuSection title="عمومی">
          {GENERAL_MENU_ITEMS.map(
            ({ href, icon: Icon, label, subtitle, highlight }) => (
              <MenuItem
                key={label}
                href={href}
                icon={<Icon className="size-5" />}
                title={label}
                subtitle={subtitle}
                onClose={onClose}
                highlight={highlight}
              />
            ),
          )}
        </MenuSection>

        <MenuSection title="پشتیبانی">
          {SUPPORT_MENU_ITEMS.map(({ href, icon: Icon, label, subtitle }) => (
            <MenuItem
              key={label}
              href={href}
              icon={<Icon className="size-5" />}
              title={label}
              subtitle={subtitle}
              onClose={onClose}
            />
          ))}
        </MenuSection>
      </nav>

      {!isAuthenticated && (
        <div className="border-t p-4">
          <Button asChild className="w-full">
            <Link href="/auth/signin" onClick={onClose}>
              ورود / ثبت‌نام
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
};

interface MenuSectionProps {
  title: string;
  children: React.ReactNode;
}

const MenuSection = ({ title, children }: MenuSectionProps) => {
  return (
    <div className="space-y-2">
      <h3 className="px-1 text-xs font-medium text-muted-foreground">{title}</h3>
      <div className="overflow-hidden rounded-2xl border bg-card">{children}</div>
    </div>
  );
};

interface MenuItemProps {
  href: string;
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onClose: () => void;
  highlight?: boolean;
}

const MenuItem = ({
  href,
  icon,
  title,
  subtitle,
  onClose,
  highlight = false,
}: MenuItemProps) => {
  return (
    <Link
      href={href}
      onClick={onClose}
      className="flex items-center gap-4 border-b px-4 py-3.5 transition-colors hover:bg-muted/60 last:border-b-0"
    >
      <span className={highlight ? "text-primary" : "text-muted-foreground"}>
        {icon}
      </span>

      <div className="min-w-0 flex-1 text-right">
        <span
          className={
            highlight ? "text-sm font-semibold text-primary" : "text-sm font-medium"
          }
        >
          {title}
        </span>
        {subtitle && (
          <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>

      <ChevronLeft className="size-4 text-muted-foreground/70" />
    </Link>
  );
};
