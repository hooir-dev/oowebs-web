import { constructMetadata } from "@/lib/metadata";
import { Metadata } from "next";
import { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { CreditHistoryDataTable } from "./CreditHistoryDataTable";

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
    namespace: "CreditHistory",
  });

  return constructMetadata({
    page: "CreditHistory",
    title: t("title"),
    description: t("description"),
    locale: locale as Locale,
    path: `/dashboard/credit-history`,
  });
}

const PAGE_SIZE = 100;

export default function CreditHistoryPage() {
  return (
    <div className="flex flex-col flex-1 min-h-0 gap-4">
      <CreditHistoryDataTable pageSize={PAGE_SIZE} />
    </div>
  );
}
