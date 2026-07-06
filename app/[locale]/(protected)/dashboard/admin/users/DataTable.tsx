"use client";

import { getUsers, GetUsersResult } from "@/actions/users/admin";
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
import {
  ColumnDef,
  ColumnPinningState,
  flexRender,
} from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  pageSize: number;
}

export function DataTable<TData, TValue>({
  columns,
  pageSize,
}: DataTableProps<TData, TValue>) {
  const [columnPinning] = useState<ColumnPinningState>({
    left: ["user"],
    right: ["actions"],
  });

  const {
    table,
    isLoading,
    isInitialLoading,
    isFetching,
    pagination,
    totalCount,
    pageCount,
    filters,
    updateFilter,
    refetch,
  } = useDataTable<TData, { search: string }>({
    columns,
    queryKey: ["admin-users"],
    pageSize,
    initialFilters: { search: "" },
    columnPinning,
    fetchData: async ({ pageIndex, pageSize, filters }) => {
      try {
        const result: GetUsersResult = await getUsers({
          pageIndex,
          pageSize,
          filter: filters.search,
        });

        if (!result.success) {
          toast.error("Failed to fetch data", {
            description: result.error,
          });
          return null;
        }

        if (result.data) {
          return {
            data: result.data.users as TData[],
            totalCount: result.data.totalCount || 0,
          };
        }

        return null;
      } catch (error: any) {
        toast.error("Failed to fetch data", {
          description: error.message,
        });
        return null;
      }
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
          placeholder="Search by Email, Name..."
          value={filters.search}
          onChange={(event) => updateFilter("search", event.target.value)}
          className="h-8 max-w-sm"
        />
      </DataTableToolbar>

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
                  <PinnedTableHead key={header.id} header={header}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </PinnedTableHead>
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
              <DataTableEmptyState colSpan={columns.length} />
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
