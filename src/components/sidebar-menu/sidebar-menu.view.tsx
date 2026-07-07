"use client";

import { useRouter } from "next/navigation";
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

import { Button } from "@/components/ui/button";
import { useIsAuthenticated } from "@/hooks/use-is-authenticated";

import type { SidebarMenuProps } from "@/components/sidebar-menu/types";

interface SidebarMenuItem {
  id: string;
  label: string;
  icon: typeof Handshake;
  subtitle?: string;
  highlight?: boolean;
  href?: string;
  onNavigate?: (helpers: SidebarNavigateHelpers) => void | Promise<void>;
}

interface SidebarNavigateHelpers {
  router: ReturnType<typeof useRouter>;
  onClose: () => void;
}

const shareDownloadLink = async ({ router, onClose }: SidebarNavigateHelpers) => {
  onClose();

  const url = `${window.location.origin}/download`;

  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({
        title: "اول‌کشاورز",
        text: "دانلود اپلیکیشن اول‌کشاورز",
        url,
      });
      return;
    } catch {
      // User dismissed share sheet.
    }
  }

  window.location.assign("/download");
};

const GENERAL_MENU_ITEMS: SidebarMenuItem[] = [
  {
    id: "invite",
    label: "دعوت از دوستان",
    subtitle: "لینک دانلود را به اشتراک بگذارید",
    icon: Handshake,
    onNavigate: shareDownloadLink,
  },
  {
    id: "hints",
    label: "راهنمای اول کشاورز",
    icon: HelpCircle,
    href: "/hints",
  },
  {
    id: "download",
    label: "دانلود اپلیکیشن",
    subtitle: "نسخه اندروید",
    icon: Download,
    highlight: true,
    href: "/download",
  },
];

const SUPPORT_MENU_ITEMS: SidebarMenuItem[] = [
  {
    id: "contact",
    label: "تماس با پشتیبانی",
    subtitle: "۰۷۱-۳۳۷۰۸۲۱۱",
    icon: Phone,
    href: "/contact",
  },
  {
    id: "about",
    label: "درباره اول کشاورز",
    icon: Info,
    href: "/about",
  },
  {
    id: "rules",
    label: "قوانین و شرایط",
    icon: List,
    href: "/rules",
  },
];

export const SidebarMenu = ({ onClose }: SidebarMenuProps) => {
  const router = useRouter();
  const isAuthenticated = useIsAuthenticated();

  const navigate = (item: SidebarMenuItem) => {
    if (item.onNavigate) {
      void item.onNavigate({ router, onClose });
      return;
    }

    if (!item.href) {
      return;
    }

    onClose();
    window.location.assign(item.href);
  };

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
          {GENERAL_MENU_ITEMS.map((item) => (
            <MenuItem
              key={item.id}
              item={item}
              onNavigate={() => navigate(item)}
            />
          ))}
        </MenuSection>

        <MenuSection title="پشتیبانی">
          {SUPPORT_MENU_ITEMS.map((item) => (
            <MenuItem
              key={item.id}
              item={item}
              onNavigate={() => navigate(item)}
            />
          ))}
        </MenuSection>
      </nav>

      {!isAuthenticated && (
        <div className="border-t p-4">
          <Button
            type="button"
            className="w-full"
            onClick={() => {
              onClose();
              window.location.assign("/auth/signin");
            }}
          >
            ورود / ثبت‌نام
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
  item: SidebarMenuItem;
  onNavigate: () => void;
}

const MenuItem = ({ item, onNavigate }: MenuItemProps) => {
  const Icon = item.icon;

  return (
    <button
      type="button"
      onClick={onNavigate}
      className="flex w-full items-center gap-4 border-b px-4 py-3.5 text-right transition-colors hover:bg-muted/60 last:border-b-0"
    >
      <span className={item.highlight ? "text-primary" : "text-muted-foreground"}>
        <Icon className="size-5" />
      </span>

      <div className="min-w-0 flex-1">
        <span
          className={
            item.highlight
              ? "text-sm font-semibold text-primary"
              : "text-sm font-medium text-foreground"
          }
        >
          {item.label}
        </span>
        {item.subtitle ? (
          <p className="mt-0.5 text-xs text-muted-foreground">{item.subtitle}</p>
        ) : null}
      </div>

      <ChevronLeft className="size-4 text-muted-foreground/70" />
    </button>
  );
};
