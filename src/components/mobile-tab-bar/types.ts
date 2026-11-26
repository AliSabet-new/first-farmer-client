export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface TabItem {
  id: string;
  label: string;
  href?: string;
  icon: React.ReactNode;
  activeIcon?: React.ReactNode;
  badgeKey?: "unseen-messages";
  /** Block navigation until session/profile validation completes. */
  requiresAuth?: boolean;
}

export type HubActionTone = "emerald" | "amber" | "sky" | "primary";

export type HubActionStep =
  | "apply-kind"
  | "request-kind"
  | "apply-service-category"
  | "browse-service-category";

export interface HubAction {
  id: string;
  title: string;
  description?: string;
  href?: string;
  requiresAuth?: boolean;
  authRedirectHref?: string;
  badgeLabel?: string;
  disable?: boolean;
  icon?: React.ReactNode;
  iconSrc?: string;
  tone?: HubActionTone;
  step?: HubActionStep;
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
  authStatus?: AuthStatus;
  dark?: boolean;
}

export interface CreateHubSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions: HubAction[];
  title: string;
  description: string;
}
