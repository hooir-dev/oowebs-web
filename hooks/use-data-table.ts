"use client";

import {
  ColumnDef as TanstackColumnDef,
  ColumnPinningState,
  getCoreRowModel,
  getSortedRowModel,
  PaginationState,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { useDebounce } from "use-debounce";

export type ColumnDef<TData, TValue = unknown> = TanstackColumnDef<
  TData,
  TValue
>;

// ============================================
// Types
// ============================================

export interface UseDataTableOptions<
  TData,
  TFilters extends Record<string, any>
> {
  /** Table columns */
  columns: ColumnDef<TData, any>[];
  /** React Query key (base) */
  queryKey: string[];
  /** Page size */
  pageSize: number;
  /** Initial filter values */
  initialFilters?: TFilters;
  /** Debounce delay for filters (ms) */
  debounceDelay?: number;
  /** Column pinning config */
  columnPinning?: ColumnPinningState;
  /** Enable column visibility state */
  enableColumnVisibility?: boolean;
  /** Fetch data function */
  fetchData: (params: {
    pageIndex: number;
    pageSize: number;
    filters: TFilters;
  }) => Promise<{ data: TData[]; totalCount: number } | null>;
}

export interface UseDataTableReturn<TData, TFilters> {
  table: ReturnType<typeof useReactTable<TData>>;
  data: TData[];
  isLoading: boolean;
  isInitialLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: Error | null;
  pagination: PaginationState;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  sorting: SortingState;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  filters: TFilters;
  setFilters: React.Dispatch<React.SetStateAction<TFilters>>;
  updateFilter: <K extends keyof TFilters>(key: K, value: TFilters[K]) => void;
  resetFilters: () => void;
  refetch: () => void;
  pageCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
}

// ============================================
// Hook: useDataTable
// ============================================

/**
 * Generic data table hook powered by React Query.
 *
 * Handles client-side data fetching, pagination, sorting, debounced filters,
 * loading states, caching, and refresh.
 */
export function useDataTable<TData, TFilters extends Record<string, any>>({
  columns,
  queryKey,
  pageSize,
  initialFilters,
  debounceDelay = 500,
  columnPinning,
  enableColumnVisibility = false,
  fetchData,
}: UseDataTableOptions<TData, TFilters>): UseDataTableReturn<TData, TFilters> {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });
  const [filters, setFilters] = useState<TFilters>(
    initialFilters ?? ({} as TFilters)
  );
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  const [debouncedFilters] = useDebounce(filters, debounceDelay);

  const hasActiveFilters = useMemo(() => {
    if (!initialFilters) return false;
    return Object.keys(initialFilters).some(
      (key) => filters[key] !== initialFilters[key]
    );
  }, [filters, initialFilters]);

  const updateFilter = useCallback(
    <K extends keyof TFilters>(key: K, value: TFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(initialFilters ?? ({} as TFilters));
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, [initialFilters]);

  const {
    data: queryResult,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      ...queryKey,
      String(pagination.pageIndex),
      String(pagination.pageSize),
      debouncedFilters,
    ],
    queryFn: async () => {
      const result = await fetchData({
        pageIndex: pagination.pageIndex,
        pageSize: pagination.pageSize,
        filters: debouncedFilters,
      });
      return result ?? { data: [], totalCount: 0 };
    },
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data ?? [];
  const totalCount = queryResult?.totalCount ?? 0;
  const pageCount = Math.ceil(totalCount / pagination.pageSize);

  const isInitialLoading = isLoading && data.length === 0;

  const table = useReactTable({
    data,
    columns: columns as ColumnDef<TData, unknown>[],
    pageCount,
    state: {
      sorting,
      pagination,
      columnPinning: columnPinning ?? { left: [], right: [] },
      columnVisibility,
    },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onColumnVisibilityChange: enableColumnVisibility
      ? setColumnVisibility
      : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    manualFiltering: true,
    enableColumnPinning: !!columnPinning,
    debugTable: process.env.NODE_ENV === "development",
  });

  return {
    table,
    data,
    isLoading,
    isInitialLoading,
    isFetching,
    isError,
    error,
    pagination,
    setPagination,
    sorting,
    setSorting,
    filters,
    setFilters,
    updateFilter,
    resetFilters,
    refetch,
    pageCount,
    totalCount,
    hasActiveFilters,
  };
}
