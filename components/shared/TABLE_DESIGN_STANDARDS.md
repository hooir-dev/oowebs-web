# Table Design Standards

Unified table design standards for the NEXTY.DEV template.

---

## Table of Contents

1. [Overview](#1-overview)
2. [Loading Container](#2-loading-container-datatablecontainer)
3. [Skeleton](#3-skeleton-tableskeleton)
4. [Empty State](#4-empty-state-datatableemptystate)
5. [Toolbar](#5-toolbar-datatabletoolbar)
6. [Pinned Columns](#6-pinned-columns-pinnedcolumn)
7. [Sortable Header](#7-sortable-header-sortableheader)
8. [Pagination](#8-pagination)
9. [Data Hook](#9-data-hook-usedatatable)
10. [Max Height](#10-max-height)
11. [Page Layout](#11-page-layout)
12. [Quick Checklist](#12-quick-checklist)
13. [Related Files](#13-related-files)

---

## 1. Overview

All dashboard tables in this project are **client-side rendered** and fetch data with `@tanstack/react-query` via `hooks/use-data-table.ts` (or `useQuery` directly for special cases).

Key UX conventions:

- Default `rounded-md border` around the table area.
- Skeleton on first load, shimmer progress bar + dimmed content on refresh.
- Search / filters on the **left**, refresh button on the **top-right**.
- Sticky pinned columns for primary identifiers and actions.
- Unified `TablePagination` at the bottom.

---

## 2. Loading Container `DataTableContainer`

File: `components/shared/data-table-container.tsx`

### Two-stage loading

- **Initial load**: shows skeleton table.
- **Subsequent refresh**: keeps data visible, dims to 50 %, and shows a shimmer progress bar at the top.

### Default styling

The container renders `rounded-md border` by default. Override with `className` if needed.

### Standard usage

```tsx
import {
  DataTableContainer,
  getTableLoadingState,
} from "@/components/shared/data-table-container";

const { isInitialLoading, isFetching, hasData } = getTableLoadingState({
  isLoading,
  dataLength: data.length,
});

<DataTableContainer
  isInitialLoading={isInitialLoading}
  isFetching={isFetching}
  hasData={hasData}
  columnCount={columns.length}
  maxHeight="calc(100vh - 280px)"
>
  <Table>...</Table>
</DataTableContainer>
```

> ⚠️ Always derive loading state with `getTableLoadingState()`.

---

## 3. Skeleton `TableSkeleton`

File: `components/shared/table-skeleton.tsx`

- First column width 80 %, others 60 %.
- Default 5 rows.
- Header skeleton width `w-20`.

```tsx
import { TableSkeleton } from "@/components/shared/table-skeleton";

<TableSkeleton columnCount={5} rowCount={5} />
```

---

## 4. Empty State `DataTableEmptyState`

File: `components/shared/data-table-container.tsx`

- Centered, `h-24`, `text-muted-foreground`.
- Default message `"No results found."`.
- `colSpan` must equal total column count.

```tsx
<DataTableEmptyState colSpan={columns.length} message="No results." />
```

---

## 5. Toolbar `DataTableToolbar`

File: `components/shared/data-table-toolbar.tsx`

### Layout rule

- Left: search input + filter selects.
- Right: refresh button (spins while `isRefreshing`).

```tsx
import { DataTableToolbar } from "@/components/shared/data-table-toolbar";

<DataTableToolbar onRefresh={refetch} isRefreshing={isFetching}>
  <Input
    placeholder="Search..."
    value={filters.search}
    onChange={(e) => updateFilter("search", e.target.value)}
    className="h-8 max-w-sm"
  />
  <Select>...</Select>
</DataTableToolbar>
```

---

## 6. Pinned Columns `PinnedColumn`

File: `components/shared/pinned-column.tsx`

### Style constants

| Constant | Value |
|----------|-------|
| `headerZIndex` | `40` |
| `cellZIndex` | `20` |
| `leftShadow` | `2px 0 4px -2px rgba(0,0,0,0.1)` |
| `rightShadow` | `-2px 0 4px -2px rgba(0,0,0,0.1)` |
| `backgroundColor` | `var(--background)` |

### Standard usage

```tsx
import {
  PinnedTableHead,
  PinnedTableCell,
} from "@/components/shared/pinned-column";

<TableHeader>
  {table.getHeaderGroups().map((headerGroup) => (
    <TableRow key={headerGroup.id}>
      {headerGroup.headers.map((header) => (
        <PinnedTableHead key={header.id} header={header}>
          {flexRender(header.column.columnDef.header, header.getContext())}
        </PinnedTableHead>
      ))}
    </TableRow>
  ))}
</TableHeader>

<TableBody>
  {table.getRowModel().rows.map((row) => (
    <TableRow key={row.id}>
      {row.getVisibleCells().map((cell) => (
        <PinnedTableCell key={cell.id} cell={cell} />
      ))}
    </TableRow>
  ))}
</TableBody>
```

### Declaring pinned columns

```tsx
const table = useReactTable({
  data,
  columns,
  state: {
    columnPinning: {
      left: ["user"],
      right: ["actions"],
    },
  },
});
```

> ⚠️ Use `PinnedTableHead` / `PinnedTableCell` for **all** cells in the table.
> ⚠️ Pinned columns should declare `size` + `minSize` + `maxSize`.

---

## 7. Sortable Header `SortableHeader`

File: `components/shared/sortable-header.tsx`

### TanStack mode

```tsx
import { SortableHeader } from "@/components/shared/sortable-header";

const columns = [
  {
    accessorKey: "createdAt",
    header: ({ column }) => <SortableHeader column={column} title="Created At" />,
  },
];
```

### Manual mode

```tsx
import { SortableTableHeader } from "@/components/shared/sortable-header";

<SortableTableHeader
  title="Updated"
  direction={sortBy === "updatedAt" ? sortOrder : false}
  onClick={() => handleSortChange("updatedAt")}
/>
```

---

## 8. Pagination

File: `components/shared/table-elements.tsx`

```tsx
import { TablePagination } from "@/components/shared/table-elements";

<TablePagination
  pageIndex={table.getState().pagination.pageIndex}
  pageCount={table.getPageCount()}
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
```

### Style rules

- Info text: `text-xs text-muted-foreground`.
- Numbers: bold.
- Separator: `·`.
- Page size selector width: `64px`, label `/ page`.
- Nav buttons: `variant="ghost" size="icon" h-8 w-8`.

---

## 9. Data Hook `useDataTable`

File: `hooks/use-data-table.ts`

Built on `@tanstack/react-query`. Manages pagination, debounced filters, sorting, loading states, caching, and refetch.

```tsx
import { useDataTable } from "@/hooks/use-data-table";

const {
  table,
  isLoading,
  isFetching,
  isInitialLoading,
  refetch,
  pagination,
  totalCount,
  pageCount,
  filters,
  updateFilter,
} = useDataTable<MyRow, { search: string; status: string }>({
  columns,
  queryKey: ["my-resource"],
  pageSize: 20,
  initialFilters: { search: "", status: "" },
  fetchData: async ({ pageIndex, pageSize, filters }) => {
    const result = await fetchFromServer({ pageIndex, pageSize, ...filters });
    return result.success
      ? { data: result.data.items, totalCount: result.data.total }
      : null;
  },
});
```

### Notes

- Provide a unique `queryKey` per resource.
- Filters are debounced (default 500 ms).
- `fetchData` receives the current page, page size, and debounced filters.
- Sorting is client-side on the current page by default.

---

## 10. Max Height

Use `maxHeight` on `DataTableContainer` with internal scrolling so filters / pagination remain visible.

| Scenario | Recommended value |
|----------|-------------------|
| Standard page (breadcrumbs + title + filters) | `calc(100vh - 280px)` |
| Compact page | `calc(100vh - 240px)` |
| Complex filters | `calc(100vh - 320px)` |
| Modal | `calc(100vh - 400px)` |

---

## 11. Page Layout

Dashboard pages should **not** fetch table data server-side. They only render the table component.

```tsx
export default function MyPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Title</h1>
        <p className="text-muted-foreground">Description</p>
      </div>
      <MyDataTable pageSize={20} />
    </div>
  );
}
```

Inside the table component:

```tsx
<div className="space-y-4">
  <DataTableToolbar onRefresh={refetch} isRefreshing={isFetching}>
    <Input ... />
    <Select ... />
  </DataTableToolbar>

  <DataTableContainer maxHeight="calc(100vh - 280px)" ...>
    <Table>...</Table>
  </DataTableContainer>

  <TablePagination ... />
</div>
```

---

## 12. Quick Checklist

When building a new table page:

- [ ] Use client-side rendering with `useDataTable` (or `useQuery` for special cases)
- [ ] Provide a unique `queryKey`
- [ ] Wrap `<Table>` with `DataTableContainer` (default border)
- [ ] Use `getTableLoadingState()` for loading flags
- [ ] Set `maxHeight` on the container
- [ ] Use `DataTableToolbar` with filters/search on the left and refresh on the right
- [ ] Use `PinnedTableHead` / `PinnedTableCell` for all cells
- [ ] Declare `size` / `minSize` / `maxSize` on columns
- [ ] Declare `columnPinning` (left key column, right actions column)
- [ ] Use `SortableHeader` for sortable columns
- [ ] Use `DataTableEmptyState` with correct `colSpan`
- [ ] Use `TablePagination` at the bottom
- [ ] Dashboard page does **not** fetch table data server-side

---

## 13. Related Files

| File | Purpose |
|------|---------|
| `components/shared/data-table-container.tsx` | Loading container, empty state, loading helper |
| `components/shared/table-skeleton.tsx` | Skeleton table |
| `components/shared/data-table-toolbar.tsx` | Toolbar with left filters + right refresh |
| `components/shared/pinned-column.tsx` | Pinned column cells |
| `components/shared/sortable-header.tsx` | Sortable headers |
| `components/shared/table-elements.tsx` | Pagination, pinned column constants |
| `components/ui/table.tsx` | shadcn/ui base table |
| `components/providers/query-provider.tsx` | React Query provider |
| `hooks/use-data-table.ts` | React Query powered data table hook |
