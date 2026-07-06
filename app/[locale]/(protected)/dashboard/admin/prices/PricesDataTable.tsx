"use client";

import { getAdminPricingPlans } from "@/actions/prices/admin";
import { GroupManagementDialog } from "@/app/[locale]/(protected)/dashboard/admin/prices/GroupManagementDialog";
import { columns } from "@/app/[locale]/(protected)/dashboard/admin/prices/Columns";
import {
  DataTableContainer,
  DataTableEmptyState,
} from "@/components/shared/data-table-container";
import { DataTableToolbar } from "@/components/shared/data-table-toolbar";
import { PinnedTableCell, PinnedTableHead } from "@/components/shared/pinned-column";
import { TablePagination } from "@/components/shared/table-elements";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link as I18nLink } from "@/i18n/routing";
import { pricingPlans as pricingPlansSchema } from "@/lib/db/schema";
import {
  ColumnDef,
  ColumnPinningState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { useQuery } from "@tanstack/react-query";
import { PlusCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

type PricingPlan = typeof pricingPlansSchema.$inferSelect;

const PAGE_SIZE = 20;

export function PricesDataTable() {
  const t = useTranslations("Prices.PricesDataTable");

  const {
    data: plans = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["admin-pricing-plans"],
    queryFn: async () => {
      const result = await getAdminPricingPlans();
      if (!result.success) {
        toast.error("Failed to fetch pricing plans", {
          description: result.error,
        });
        throw new Error(result.error || "Failed to fetch pricing plans");
      }
      return (result.data as PricingPlan[]) || [];
    },
  });

  const [sorting, setSorting] = useState<SortingState>([
    { id: "environment", desc: false },
    { id: "displayOrder", desc: false },
  ]);
  const [columnPinning] = useState<ColumnPinningState>({
    left: ["environment", "cardTitle"],
    right: ["actions"],
  });

  const table = useReactTable({
    data: plans,
    columns: columns as ColumnDef<PricingPlan, unknown>[],
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnPinningChange: () => {},
    state: {
      sorting,
      columnPinning,
    },
    initialState: {
      pagination: {
        pageSize: PAGE_SIZE,
      },
    },
  });

  return (
    <div className="w-full flex flex-col flex-1 min-h-0 gap-4">
      <DataTableToolbar
        onRefresh={refetch}
        isRefreshing={isFetching}
        actions={
          <div className="flex items-center gap-2">
            <GroupManagementDialog plans={plans} />
            <Button asChild size="sm">
              <I18nLink
                href="/dashboard/admin/prices/new"
                title="Create New Plan"
                prefetch={false}
              >
                <PlusCircle className="mr-2 h-4 w-4" /> Create New Plan
              </I18nLink>
            </Button>
          </div>
        }
      >
        <Input
          placeholder="Filter by title..."
          value={
            (table.getColumn("cardTitle")?.getFilterValue() as string) ?? ""
          }
          onChange={(event) =>
            table.getColumn("cardTitle")?.setFilterValue(event.target.value)
          }
          className="h-8 max-w-sm"
        />
        <Select
          value={
            (table.getColumn("environment")?.getFilterValue() as string) ??
            "all"
          }
          onValueChange={(value) => {
            const filterValue = value === "all" ? null : value;
            table.getColumn("environment")?.setFilterValue(filterValue);
          }}
        >
          <SelectTrigger className="h-8 w-[180px] text-xs">
            <SelectValue placeholder="Filter Environment" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Environments</SelectItem>
            <SelectItem value="test">Test</SelectItem>
            <SelectItem value="live">Live</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={
            (table.getColumn("provider")?.getFilterValue() as string) ??
            "all"
          }
          onValueChange={(value) => {
            const filterValue = value === "all" ? null : value;
            table.getColumn("provider")?.setFilterValue(filterValue);
          }}
        >
          <SelectTrigger className="h-8 w-[140px] text-xs">
            <SelectValue placeholder="Filter Provider" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Providers</SelectItem>
            <SelectItem value="stripe">Stripe</SelectItem>
            <SelectItem value="creem">Creem</SelectItem>
            <SelectItem value="none">None</SelectItem>
          </SelectContent>
        </Select>
      </DataTableToolbar>

      <DataTableContainer
        isInitialLoading={isLoading && plans.length === 0}
        isFetching={isFetching}
        hasData={plans.length > 0}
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
              <DataTableEmptyState
                colSpan={columns.length}
                message={t("noPlansFound")}
              />
            )}
          </TableBody>
        </Table>
      </DataTableContainer>

      <TablePagination
        pageIndex={table.getState().pagination.pageIndex}
        pageCount={table.getPageCount()}
        totalItems={table.getFilteredRowModel().rows.length}
        isLoading={isLoading}
        onPrevious={() => table.previousPage()}
        onNext={() => table.nextPage()}
        pageSize={table.getState().pagination.pageSize}
        onPageSizeChange={(size) => table.setPageSize(size)}
        onPageChange={(index) => table.setPageIndex(index)}
        showFirstLast={table.getPageCount() > 5}
        infoMode="range"
      />
    </div>
  );
}
