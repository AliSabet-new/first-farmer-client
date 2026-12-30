import type { LucideIcon } from "lucide-react";
import type { ColumnDef, SortingState, OnChangeFn } from "@tanstack/react-table";

export type TablePaginationConfig = {
  pageSize?: number;
  showPagination?: boolean;
  mode?: "client" | "server";
  pageIndex?: number;
  pageCount?: number;
  totalItems?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
  onPageChange?: (pageIndex: number) => void;
  /** Show an input to jump to a 1-based page number. Defaults to true. */
  showPageJump?: boolean;
};

export type TableSearchConfig<TData> = {
  placeholder: string;
  mode?: "client" | "server";
  value?: string;
  onChange?: (value: string) => void;
  field?: keyof TData | (keyof TData)[];
};

export interface TableConfig<TData> {
  columns: ColumnDef<TData>[];
  manualSorting?: boolean;
  emptyState?: {
    icon: LucideIcon;
    title: string;
    description: string;
  };
  pagination?: TablePaginationConfig;
  onRowClick?: (row: TData) => void;
  enableRowClick?: boolean;
  getRowClassName?: (row: TData) => string | undefined;
  search?: TableSearchConfig<TData>;
}

export interface DataTableProps<TData> {
  data: TData[];
  isLoading?: boolean;
  config: TableConfig<TData>;
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  className?: string;
}

