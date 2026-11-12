"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutDashboard,
  Users,
  Package,
  Settings,
  Store,
  BarChart3,
  ShoppingBag,
  FileText,
  ShoppingCart,
  Bell,
  Video,
  Flag,
  Ticket,
  Newspaper,
  Headphones,
  Calendar,
  Tag,
  Hash,
  DollarSign,
  Megaphone,
  History,
  MessageSquareQuote,
  Search,
  Shield,
  Wrench,
  ClipboardList,
  Wallet,
  Receipt,
  Lock,
  Ban,
  type LucideIcon,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";

import type { AppSidebarProps, IconName } from "@/components/dashboard/types";

const iconMap: Record<IconName, LucideIcon> = {
  Home,
  LayoutDashboard,
  Users,
  Package,
  Settings,
  Store,
  BarChart3,
  ShoppingBag,
  FileText,
  ShoppingCart,
  Bell,
  Video,
  Flag,
  Ticket,
  Newspaper,
  Headphones,
  Calendar,
  Tag,
  Hash,
  DollarSign,
  Megaphone,
  History,
  MessageSquareQuote,
  Search,
  Shield,
  Wrench,
  ClipboardList,
  Wallet,
  Receipt,
  Lock,
  Ban,
};

function Icon({ name, className }: { name: IconName; className?: string }) {
  const IconComponent = iconMap[name];
  return <IconComponent className={className} />;
}

function isMenuItemActive(pathname: string, url: string) {
  if (url === "/admin") return pathname === "/admin";
  return pathname === url || pathname.startsWith(`${url}/`);
}

export function AppSidebar({
  menuItems = [],
  menuGroups,
  linkItems,
  header,
  settingsItems = [],
  showUser = true,
  ...props
}: AppSidebarProps & React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const groups =
    menuGroups && menuGroups.length > 0
      ? menuGroups
      : menuItems.length > 0
        ? [{ label: "منوی اصلی", items: menuItems }]
        : [];

  return (
    <Sidebar collapsible="icon" {...props} side="right">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            {header.href ? (
              <SidebarMenuButton size="lg" asChild>
                <Link href={header.href}>
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <Icon name={header.icon} className="size-4" />
                  </div>
                  <div className="grid flex-1 text-right text-sm leading-tight">
                    <span className="truncate font-semibold">
                      {header.title}
                    </span>
                    <span className="truncate text-xs">{header.subtitle}</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            ) : (
              <SidebarMenuButton size="lg">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Icon name={header.icon} className="size-4" />
                </div>
                <div className="grid flex-1 text-right text-sm leading-tight">
                  <span className="truncate font-semibold">{header.title}</span>
                  <span className="truncate text-xs">{header.subtitle}</span>
                </div>
              </SidebarMenuButton>
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {linkItems && linkItems.length > 0 ? (
          <SidebarGroup>
            <SidebarGroupLabel>لینک‌های سریع</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {linkItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.url}
                      tooltip={item.title}
                    >
                      <Link href={item.url}>
                        <Icon name={item.icon} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}

        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={`${group.label}-${item.url}`}>
                    <SidebarMenuButton
                      asChild
                      isActive={isMenuItemActive(pathname, item.url)}
                      tooltip={item.title}
                    >
                      <Link href={item.url}>
                        <Icon name={item.icon} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        {settingsItems.length > 0 ? (
          <SidebarGroup>
            <SidebarGroupLabel>تنظیمات</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {settingsItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isMenuItemActive(pathname, item.url)}
                      tooltip={item.title}
                    >
                      <Link href={item.url}>
                        <Icon name={item.icon} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}
      </SidebarContent>
      {showUser ? (
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem className="flex w-full items-center" />
          </SidebarMenu>
        </SidebarFooter>
      ) : null}
    </Sidebar>
  );
}
