"use client";

import { getOrders, GetOrdersResult } from "@/actions/orders/admin";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table";
import { useDataTable } from "@/hooks/use-data-table";
import {
  ALL_ORDER_TYPES,
  ORDER_PROVIDERS,
} from "@/lib/payments/provider-utils";
import {
  ColumnDef,
  ColumnPinningState,
  flexRender,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  pageSize: number;
}

const ORDER_TYPES = ALL_ORDER_TYPES;
const ORDER_STATUSES = [
  "succeeded",
  "refunded",
  "partially_refunded",
  "canceled",
];

interface OrderFilters {
  search: string;
  provider: string;
  orderType: string;
  status: string;
}

export function OrdersDataTable<TData, TValue>({
  columns,
  pageSize,
}: DataTableProps<TData, TValue>) {
  const [columnPinning] = useState<ColumnPinningState>({
    left: ["id", "users"],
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
  } = useDataTable<TData, OrderFilters>({
    columns,
    queryKey: ["admin-orders"],
    pageSize,
    initialFilters: {
      search: "",
      provider: "",
      orderType: "",
      status: "",
    },
    columnPinning,
    fetchData: async ({ pageIndex, pageSize, filters }) => {
      try {
        const result: GetOrdersResult = await getOrders({
          pageIndex,
          pageSize,
          filter: filters.search,
          provider: filters.provider || undefined,
          orderType: filters.orderType || undefined,
          status: filters.status || undefined,
        });

        if (!result.success) {
          toast.error("Failed to fetch data", {
            description: result.error,
          });
          return null;
        }

        if (result.data) {
          return {
            data: result.data.orders as TData[],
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

  const filterSelects = useMemo(
    () => [
      {
        key: "provider" as const,
        label: "All Providers",
        placeholder: "Provider",
        width: "w-[180px]",
        options: ORDER_PROVIDERS,
      },
      {
        key: "orderType" as const,
        label: "All Types",
        placeholder: "Order Type",
        width: "w-[180px]",
        options: ORDER_TYPES,
      },
      {
        key: "status" as const,
        label: "All Statuses",
        placeholder: "Status",
        width: "w-[180px]",
        options: ORDER_STATUSES,
      },
    ],
    []
  );

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-4">
      <DataTableToolbar onRefresh={refetch} isRefreshing={isFetching}>
        <Input
          placeholder="Search by Email, Order ID..."
          value={filters.search}
          onChange={(event) => updateFilter("search", event.target.value)}
          className="h-8 max-w-sm"
        />
        {filterSelects.map((select) => (
          <Select
            key={select.key}
            value={filters[select.key] || "all"}
            onValueChange={(value) =>
              updateFilter(select.key, value === "all" ? "" : value)
            }
          >
            <SelectTrigger className={`${select.width} h-8 text-xs`}>
              <SelectValue placeholder={select.placeholder} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{select.label}</SelectItem>
              {select.options.map((option) => (
                <SelectItem
                  key={option}
                  value={option}
                  className={select.key === "provider" ? "capitalize" : ""}
                >
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}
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
