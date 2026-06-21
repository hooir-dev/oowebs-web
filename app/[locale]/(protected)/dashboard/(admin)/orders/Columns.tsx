"use client";

import { SortableHeader } from "@/components/shared/sortable-header";
import { Badge } from "@/components/ui/badge";
import { getOrderTypeLabel } from "@/lib/payments/provider-utils";
import { OrderWithUser } from "@/types/admin/orders";
import { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";

export const columns: ColumnDef<OrderWithUser>[] = [
  {
    accessorKey: "id",
    header: ({ column }) => <SortableHeader column={column} title="ID" />,
    size: 220,
    minSize: 180,
    cell: ({ row }) => {
      const id = row.getValue("id") as string;
      return (
        <div
          className="max-w-[200px] truncate cursor-pointer"
          onClick={() => {
            navigator.clipboard.writeText(id);
            toast.success("Copied ID to clipboard");
          }}
        >
          {id}
        </div>
      );
    },
  },
  {
    accessorKey: "users",
    header: "User",
    size: 220,
    minSize: 180,
    cell: ({ row }) => {
      const user = row.original.users;
      return (
        <div className="flex flex-col">
          <span className="font-medium">{user?.name}</span>
          <span
            className="text-muted-foreground cursor-pointer"
            onClick={() => {
              if (user?.email) {
                navigator.clipboard.writeText(user.email);
                toast.success("Copied email to clipboard");
              }
            }}
          >
            {user?.email}
          </span>
        </div>
      );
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
    header: ({ column }) => (
      <SortableHeader column={column} title="Provider Order ID" />
    ),
    size: 220,
    minSize: 180,
    cell: ({ row }) => {
      const providerOrderId = row.getValue("providerOrderId") as string;
      return (
        <div
          className="max-w-[200px] truncate cursor-pointer"
          onClick={() => {
            if (providerOrderId) {
              navigator.clipboard.writeText(providerOrderId);
              toast.success("Copied Provider Order ID to clipboard");
            }
          }}
        >
          {providerOrderId}
        </div>
      );
    },
  },
  {
    accessorKey: "amountTotal",
    header: ({ column }) => <SortableHeader column={column} title="Amount" />,
    size: 140,
    minSize: 120,
    cell: ({ row }) => {
      const currency = row.original.currency;
      const amountTotal = Number(row.original.amountTotal);
      const amountDiscount = row.original.amountDiscount
        ? Number(row.original.amountDiscount)
        : null;

      return (
        <div className="flex flex-col w-[120px]">
          <span>{formatCurrency(amountTotal, currency)}</span>
          {amountDiscount ? (
            <span className="text-xs text-muted-foreground">
              Discount: {formatCurrency(amountDiscount, currency)}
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
    header: ({ column }) => (
      <SortableHeader column={column} title="Created At" />
    ),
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
