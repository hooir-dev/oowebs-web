"use client";

import { Badge } from "@/components/ui/badge";
import { SortableHeader } from "@/components/shared/sortable-header";
import { getOrderTypeLabel } from "@/lib/payments/provider-utils";
import { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";
import { formatCurrency } from "@/lib/utils";

import type { Order } from "./DataTable";

export const columns: ColumnDef<Order>[] = [
  {
    accessorKey: "id",
    header: ({ column }) => <SortableHeader column={column} title="ID" />,
    size: 220,
    minSize: 180,
    cell: ({ row }) => {
      const id = row.getValue("id") as string;
      return <div className="max-w-[200px] truncate">{id}</div>;
    },
  },
  {
    accessorKey: "provider",
    header: ({ column }) => <SortableHeader column={column} title="Provider" />,
    size: 120,
    minSize: 100,
    cell: ({ row }) => {
      return <span className="font-mono">{row.original.provider}</span>;
    },
  },
  {
    accessorKey: "providerOrderId",
    header: ({ column }) => <SortableHeader column={column} title="Provider Order ID" />,
    size: 220,
    minSize: 180,
    cell: ({ row }) => {
      const providerOrderId = row.getValue("providerOrderId") as string;
      return <div className="max-w-[200px] truncate">{providerOrderId}</div>;
    },
  },
  {
    accessorKey: "amountTotal",
    header: ({ column }) => <SortableHeader column={column} title="Amount" />,
    size: 140,
    minSize: 120,
    cell: ({ row }) => {
      const currency = row.original.currency;
      const amount = Number(row.original.amountTotal ?? 0);

      return (
        <div className="flex flex-col w-[120px]">
          <span>{formatCurrency(amount, currency)}</span>
          {row.original.amountDiscount ? (
            <span className="text-xs text-muted-foreground">
              Discount: {formatCurrency(Number(row.original.amountDiscount), currency)}
            </span>
          ) : null}
        </div>
      );
    },
  },
  {
    accessorKey: "orderType",
    header: ({ column }) => <SortableHeader column={column} title="Type" />,
    size: 140,
    minSize: 120,
    cell: ({ row }) => (
      <Badge variant="outline">
        {getOrderTypeLabel(row.original.orderType)}
      </Badge>
    ),
  },
  {
    accessorKey: "status",
    header: ({ column }) => <SortableHeader column={column} title="Status" />,
    size: 140,
    minSize: 120,
    cell: ({ row }) => {
      const status = row.original.status as string;
      let variant: "secondary" | "destructive" | "outline" = "outline";
      if (status === "succeeded") {
        variant = "secondary";
      } else if (status === "refunded" || status === "partially_refunded") {
        variant = "destructive";
      } else {
        variant = "outline";
      }
      return <Badge variant={variant}>{status}</Badge>;
    },
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => <SortableHeader column={column} title="Created At" />,
    size: 180,
    minSize: 160,
    cell: ({ row }) => {
      const date = row.getValue("createdAt") as string | Date;
      try {
        return date ? (
          <div className="w-[180px]">
            {dayjs(date).format("YYYY-MM-DD HH:mm:ss")}
          </div>
        ) : (
          "-"
        );
      } catch {
        return "-";
      }
    },
  },
];
