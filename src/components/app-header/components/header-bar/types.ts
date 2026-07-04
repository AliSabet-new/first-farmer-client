import type { AppHeaderLeadingType } from "@/components/app-header/types";

export interface HeaderBarProps {
  showHeader: boolean;
  leadingType: AppHeaderLeadingType;
  backHref?: string;
  isAuthenticated: boolean;
  isMenuOpen: boolean;
  onMenuOpen: () => void;
}
