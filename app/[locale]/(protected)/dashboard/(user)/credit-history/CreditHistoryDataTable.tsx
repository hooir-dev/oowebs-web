"use client";

import { CreditLog, getCreditLogs } from "@/actions/usage/logs";
import {
  DataTableContainer,
  DataTableEmptyState,
  getTableLoadingState,
} from "@/components/shared/data-table-container";
import { DataTableToolbar } from "@/components/shared/data-table-toolbar";
import {
  PinnedTableCell,
  PinnedTableHead,
} from "@/components/shared/pinned-column";
import { TablePagination } from "@/components/shared/table-elements";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table";
import { useDataTable } from "@/hooks/use-data-table";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { toast } from "sonner";
import { getColumns } from "./Columns";

interface CreditHistoryDataTableProps {
  pageSize?: number;
}

export function CreditHistoryDataTable({
  pageSize = 20,
}: CreditHistoryDataTableProps) {
  const t = useTranslations("CreditHistory");

  const columns = useMemo(() => getColumns(t), [t]);

  const {
    table,
    isLoading,
    isInitialLoading,
    isFetching,
    isError,
    error,
    pagination,
    totalCount,
    pageCount,
    filters,
    updateFilter,
    refetch,
  } = useDataTable<CreditLog, { search: string }>({
    columns,
    queryKey: ["credit-history"],
    pageSize,
    initialFilters: { search: "" },
    fetchData: async ({ pageIndex, pageSize, filters }) => {
      const result = await getCreditLogs({
        pageIndex,
        pageSize,
        filter: filters.search,
      });

      if (result.success && result.data) {
        return {
          data: result.data.logs,
          totalCount: result.data.count,
        };
      }

      if (!result.success) {
        toast.error("Error", { description: result.error });
      }

      return null;
    },
  });

  const { hasData } = getTableLoadingState({
    isLoading,
    dataLength: table.getRowModel().rows.length,
  });

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-4">
      <DataTableToolbar onRefresh={refetch} isRefreshing={isFetching}>
        <Input
          placeholder={t("search_placeholder") || "Search by type or notes..."}
          value={filters.search}
          onChange={(event) => updateFilter("search", event.target.value)}
          className="h-8 max-w-sm"
        />
      </DataTableToolbar>

      {isError && error && (
        <div className="text-sm text-destructive">{error.message}</div>
      )}

      <DataTableContainer
        isInitialLoading={isInitialLoading}
        isFetching={isFetching}
        hasData={hasData}
        columnCount={columns.length}
        fillAvailableSpace
      >
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <PinnedTableHead key={header.id} header={header} />
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <PinnedTableCell key={cell.id} cell={cell} />
                  ))}
                </TableRow>
              ))
            ) : (
              <DataTableEmptyState
                colSpan={columns.length}
                message={t("no_records")}
              />
            )}
          </TableBody>
        </Table>
      </DataTableContainer>

      <TablePagination
        pageIndex={pagination.pageIndex}
        pageCount={pageCount}
        totalItems={totalCount}
        isLoading={isLoading}
        onPrevious={() => table.previousPage()}
        onNext={() => table.nextPage()}
        pageSize={pagination.pageSize}
        onPageSizeChange={(size) => table.setPageSize(size)}
        onPageChange={(index) => table.setPageIndex(index)}
        showFirstLast={pageCount > 5}
        infoMode="range"
      />
    </div>
  );
}
