import type { ReactNode } from "react";

export type BottomNavigationPlusType = "ads" | "land" | "video";

export type BottomNavigationPlusProps = {
  type: BottomNavigationPlusType;
  dark?: boolean;
  details?: boolean;
  onPlusClick?: () => void;
  plusIcon?: ReactNode;
  onFabOpenChange?: (open: boolean) => void;
  videoIcon?: boolean;
  visible?: boolean;
  maxWidth?: string;
  reserveSpace?: boolean;
};
