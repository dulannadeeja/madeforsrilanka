import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPlannerData } from "@/lib/data/planner";
import { Planner } from "@/components/planner/Planner";
import { canonical } from "@/lib/seo/site-map";

export const revalidate = 86400;
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Plan");
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: canonical("/plan") };
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Plan my trip with Kotiya (step 5 part 5). */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [data, sp] = await Promise.all([getPlannerData(), searchParams]);
  return <main className="bg-card"><Planner data={data} preset={{ who: one(sp.who), feel: one(sp.feel), trip: one(sp.trip), want: one(sp.want), mon: one(sp.mon) }} /></main>;
}
