import { Locale } from "@/i18n/routing";
import { constructMetadata } from "@/lib/metadata";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { EnvironmentAlert } from "./EnvironmentAlert";
import { PricesDataTable } from "./PricesDataTable";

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
    namespace: "Prices",
  });

  return constructMetadata({
    title: t("title"),
    description: t("description"),
    locale: locale as Locale,
    path: `/dashboard/admin/prices`,
  });
}

export default function AdminPricesPage() {
  return (
    <div className="flex flex-col flex-1 min-h-0 gap-6">
      <EnvironmentAlert />
      <PricesDataTable />
    </div>
  );
}
