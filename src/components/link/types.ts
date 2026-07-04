import type { ReactNode } from "react";

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  className?: string;
  backButton?: boolean;
  href: string;
  children?: ReactNode;
  storageKey?: string;
}

