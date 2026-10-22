import { ReactNode } from "react";

export type MobileSearchPickerOption = {
  id: number | string;
  label: string;
  /** Optional thumbnail shown beside the label in the list. */
  imageUrl?: string | null;
};

export type MobileSearchListPanelProps = {
  title: string;
  onBack: () => void;
  options: MobileSearchPickerOption[];
  selectedId?: number | string | null;
  onSelect: (option: MobileSearchPickerOption) => void;
  searchPlaceholder?: string;
  emptyText?: string;
  isLoading?: boolean;
  loadingText?: string;
  onSearchChange?: (query: string) => void;
  filterLocally?: boolean;
  /** When false, keyboard stays closed until the user taps the search field (mobile). */
  autoFocusSearch?: boolean;
};

export type MobileSearchPickerRowProps = {
  label: string;
  value?: string | null;
  placeholder: string;
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  required?: boolean;
  icon?: ReactNode;
};
