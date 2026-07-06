import { constructMetadata } from "@/lib/metadata";
import { Metadata } from "next";
import { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { columns } from "./Columns";
import { OrdersDataTable } from "./DataTable";

type Params = Promise<{ locale: string }>;

type MetadataProps = {
  params: Params;
};

export async function generateMetadata({
  params,
}: MetadataProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "Orders",
  });

  return constructMetadata({
    title: t("title"),
    description: t("description"),
    locale: locale as Locale,
    path: `/dashboard/admin/orders`,
  });
}

const PAGE_SIZE = 100;

export default function AdminOrdersPage() {
  return (
    <div className="flex flex-col flex-1 min-h-0 gap-4">
      <OrdersDataTable columns={columns} pageSize={PAGE_SIZE} />
    </div>
  );
}
