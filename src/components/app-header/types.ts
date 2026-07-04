export type AppHeaderLeadingType = "logo" | "back";

export interface AppHeaderProps {
  showHeader?: boolean;
  leadingType?: AppHeaderLeadingType;
  backHref?: string;
  searchQueryKey?: string;
  maxWidth?: string;
  className?: string;
  showFloatingSupportOnHome?: boolean;
}
