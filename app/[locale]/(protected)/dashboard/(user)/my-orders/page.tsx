import { Metadata } from "next";
import { columns } from "./Columns";
import { MyOrdersDataTable } from "./DataTable";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "My Orders",
    description: "View your order history",
  };
}

const PAGE_SIZE = 100;

export default function MyOrdersPage() {
  return (
    <div className="flex flex-col flex-1 min-h-0 gap-4">
      <MyOrdersDataTable columns={columns} pageSize={PAGE_SIZE} />
    </div>
  );
}
