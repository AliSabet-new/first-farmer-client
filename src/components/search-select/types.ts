import { ReactNode } from "react";

export type RenderDisplayValueArgs<TItem, TValueKey extends keyof TItem> = {
  selectedItem: TItem | null;
  placeholder: string;
  defaultDisplayValue: ReactNode;
  config: SearchSelectConfig<TItem, TValueKey>;
};

export type RenderOptionArgs<TItem> = {
  item: TItem;
  isSelected: boolean;
  defaultContent: ReactNode;
};

export type SearchSelectConfig<TItem, TValueKey extends keyof TItem> = {
  valueField: TValueKey;
  searchFields: Array<keyof TItem>;
  getOptionLabel?: (item: TItem) => ReactNode;
  /** When set, list rows show a thumbnail beside the label. */
  getOptionImageUrl?: (item: TItem) => string | null | undefined;
  renderDisplayValue?: (
    args: RenderDisplayValueArgs<TItem, TValueKey>
  ) => ReactNode;
  renderOption?: (args: RenderOptionArgs<TItem>) => ReactNode;
};

export interface SearchSelectProps<TItem, TValueKey extends keyof TItem> {
  data: TItem[];
  value?: TItem[TValueKey] | null;
  onChange?: (value: TItem[TValueKey] | null, item: TItem | null) => void;
  config: SearchSelectConfig<TItem, TValueKey>;
  placeholder?: string;
  emptyState?: string;
  searchPlaceholder?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
  isLoading?: boolean;
  loadingText?: string;
  renderDisplayValue?: (
    args: RenderDisplayValueArgs<TItem, TValueKey>
  ) => ReactNode;
  renderOption?: (args: RenderOptionArgs<TItem>) => ReactNode;
  menuClassName?: string;
  menuPlacement?: "top" | "bottom";
  onOpenChange?: (open: boolean) => void;
  onSearchChange?: (query: string) => void;
  filterLocally?: boolean;
  displayLabel?: string | null;
}
