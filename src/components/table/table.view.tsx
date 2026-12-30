"use client";

import { useEffect, useMemo, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type SortingState,
  type OnChangeFn,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { persianIncludes } from "@/lib/persian-search";
import { cn } from "@/lib/utils";

import type { DataTableProps } from "@/components/table/types";

export const DataTable = <TData,>({
  data,
  isLoading = false,
  config,
  sorting: controlledSorting,
  onSortingChange,
  className,
}: DataTableProps<TData>) => {
  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const [internalSearchValue, setInternalSearchValue] = useState("");

  const sorting = controlledSorting ?? internalSorting;

  const handleSortingChange: OnChangeFn<SortingState> = (updaterOrValue) => {
    if (onSortingChange) {
      onSortingChange(updaterOrValue);
    } else {
      setInternalSorting((prev) => {
        if (typeof updaterOrValue === "function") {
          return updaterOrValue(prev);
        }
        return updaterOrValue;
      });
    }
  };

  const {
    columns,
    manualSorting = false,
    emptyState,
    pagination = { pageSize: 10, showPagination: true, mode: "client" },
    onRowClick,
    enableRowClick = true,
    getRowClassName,
    search,
  } = config;

  const isServerPagination = pagination.mode === "server";
  const isServerSearch = search?.mode === "server";
  const searchValue = isServerSearch ? (search.value ?? "") : internalSearchValue;

  const handleSearchChange = (value: string) => {
    if (isServerSearch) {
      search?.onChange?.(value);
      return;
    }
    setInternalSearchValue(value);
  };

  const filteredData = useMemo(() => {
    if (isServerSearch || !search || !searchValue) {
      return data;
    }

    const needle = searchValue.trim();
    const fields = Array.isArray(search.field) ? search.field : search.field ? [search.field] : [];

    return data.filter((item) =>
      fields.some((field) => {
        const fieldValue = item[field];
        if (fieldValue === null || fieldValue === undefined) {
          return false;
        }
        return persianIncludes(String(fieldValue), needle);
      }),
    );
  }, [data, searchValue, search, isServerSearch]);

  const pageSize = pagination.pageSize ?? 10;
  const pageIndex = isServerPagination ? (pagination.pageIndex ?? 0) : undefined;

  const table = useReactTable({
    data: filteredData || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    ...(isServerPagination
      ? {
          manualPagination: true,
          pageCount: pagination.pageCount ?? 0,
        }
      : {
          getPaginationRowModel: getPaginationRowModel(),
          getSortedRowModel: getSortedRowModel(),
          getFilteredRowModel: getFilteredRowModel(),
        }),
    onSortingChange: handleSortingChange,
    manualSorting,
    state: {
      sorting,
      ...(isServerPagination ? { pagination: { pageIndex: pageIndex ?? 0, pageSize } } : {}),
    },
    initialState: {
      pagination: {
        pageSize,
      },
    },
  });

  const EmptyStateIcon = emptyState?.icon;
  const currentPageIndex = isServerPagination ? (pageIndex ?? 0) : table.getState().pagination.pageIndex;
  const totalPages = isServerPagination ? (pagination.pageCount ?? 0) : table.getPageCount();
  const totalItems = isServerPagination ? (pagination.totalItems ?? data.length) : table.getFilteredRowModel().rows.length;
  const canPreviousPage = isServerPagination
    ? (pagination.hasPreviousPage ?? currentPageIndex > 0)
    : table.getCanPreviousPage();
  const canNextPage = isServerPagination
    ? (pagination.hasNextPage ?? currentPageIndex + 1 < totalPages)
    : table.getCanNextPage();
  const showPageJump = pagination.showPageJump !== false && Math.max(totalPages, 1) > 1;

  const [jumpPageInput, setJumpPageInput] = useState(String(currentPageIndex + 1));

  useEffect(() => {
    setJumpPageInput(String(currentPageIndex + 1));
  }, [currentPageIndex]);

  const goToPageIndex = (nextIndex: number) => {
    const maxIndex = Math.max(totalPages - 1, 0);
    const clamped = Math.min(Math.max(nextIndex, 0), maxIndex);
    if (isServerPagination) {
      pagination.onPageChange?.(clamped);
      return;
    }
    table.setPageIndex(clamped);
  };

  const handlePreviousPage = () => {
    goToPageIndex(currentPageIndex - 1);
  };

  const handleNextPage = () => {
    goToPageIndex(currentPageIndex + 1);
  };

  const handleJumpSubmit = () => {
    const parsed = Number.parseInt(jumpPageInput.replace(/[^\d]/g, ""), 10);
    if (!Number.isFinite(parsed)) {
      setJumpPageInput(String(currentPageIndex + 1));
      return;
    }
    goToPageIndex(parsed - 1);
  };

  return (
    <div className={cn("rounded-lg border bg-card", className)}>
      {search ? (
        <div className="border-b p-4">
          <div className="relative">
            <Search className="absolute top-1/2 right-3 size-4 -translate-y-1/2 transform text-muted-foreground" />
            {searchValue ? (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className="absolute top-1/2 left-3 -translate-y-1/2 rounded-sm text-muted-foreground transition-colors hover:text-foreground"
                aria-label="پاک کردن جستجو"
              >
                <X className="size-4" />
              </button>
            ) : null}
            <Input
              type="text"
              placeholder={search.placeholder}
              value={searchValue}
              onChange={(event) => handleSearchChange(event.target.value)}
              className={cn("pr-9", searchValue && "pl-9")}
            />
          </div>
        </div>
      ) : null}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="text-right">
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={`skeleton-${i}`}>
                  {columns.map((_, colIndex) => (
                    <TableCell key={`skeleton-cell-${i}-${colIndex}`}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className={cn(
                    enableRowClick && onRowClick && "cursor-pointer",
                    getRowClassName?.(row.original) ??
                      (enableRowClick && onRowClick ? "hover:bg-muted/50" : ""),
                  )}
                  onClick={() => {
                    if (enableRowClick && onRowClick) {
                      onRowClick(row.original);
                    }
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    {EmptyStateIcon ? (
                      <EmptyStateIcon className="size-12 text-muted-foreground opacity-50" />
                    ) : null}
                    <p className="text-lg font-medium text-foreground">
                      {emptyState?.title || "داده‌ای یافت نشد"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {emptyState?.description ||
                        "در حال حاضر هیچ داده‌ای در سیستم ثبت نشده است."}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {!isLoading && (data.length > 0 || isServerPagination) && pagination.showPagination !== false ? (
        <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-muted-foreground">
              صفحه {(currentPageIndex + 1).toLocaleString("fa-IR")} از{" "}
              {Math.max(totalPages, 1).toLocaleString("fa-IR")}
            </p>
            <p className="text-sm text-muted-foreground">
              ({totalItems.toLocaleString("fa-IR")} مورد)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {showPageJump ? (
              <form
                className="flex items-center gap-1.5"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleJumpSubmit();
                }}
              >
                <Label
                  htmlFor="data-table-page-jump"
                  className="whitespace-nowrap text-xs text-muted-foreground"
                >
                  برو به صفحه
                </Label>
                <Input
                  id="data-table-page-jump"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={jumpPageInput}
                  onChange={(event) => setJumpPageInput(event.target.value)}
                  className="h-8 w-16 text-center"
                  aria-label="شماره صفحه"
                />
                <Button type="submit" variant="secondary" size="sm" className="h-8 px-2.5">
                  برو
                </Button>
              </form>
            ) : null}
            <Button variant="outline" size="sm" onClick={handlePreviousPage} disabled={!canPreviousPage}>
              <ChevronRight className="size-4" />
              قبلی
            </Button>
            <Button variant="outline" size="sm" onClick={handleNextPage} disabled={!canNextPage}>
              بعدی
              <ChevronLeft className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
