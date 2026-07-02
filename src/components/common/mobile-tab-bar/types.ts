export interface TabItem {
  id: string;
  label: string;
  href?: string;
  icon: React.ReactNode;
  activeIcon?: React.ReactNode;
  badgeKey?: "unseen-messages";
}

export interface HubAction {
  id: string;
  title: string;
  description: string;
  href: string;
  requiresAuth?: boolean;
  authRedirectHref?: string;
}

export interface MobileTabBarProps {
  items?: TabItem[];
  hubActions?: HubAction[];
  dark?: boolean;
  reserveSpace?: boolean;
  maxWidth?: string;
  fabLabel?: string;
  fabIconSrc?: string;
  fabAriaLabel?: string;
  hubTitle?: string;
  hubDescription?: string;
  hubQueryKey?: string;
  className?: string;
}

export interface TabBarItemProps {
  item: TabItem;
  active: boolean;
  badgeCount?: number | null;
}

export interface CreateHubSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions: HubAction[];
  title: string;
  description: string;
}

export interface FabButtonProps {
  label: string;
  iconSrc: string;
  ariaLabel: string;
  maxWidth?: string;
  onClick: () => void;
}

export interface NotchShellProps {
  dark?: boolean;
  maxWidth?: string;
  children: React.ReactNode;
}
