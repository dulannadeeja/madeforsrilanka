import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ComingSoon } from "@/components/site/ComingSoon";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("BeforeYouGo"))("title"), robots: { index: false } };
}
export default async function Page() {
  const t = await getTranslations("BeforeYouGo");
  return <ComingSoon title={t("heading")} line={t("line")} />;
}
