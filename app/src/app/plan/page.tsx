import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPlannerData, plannerWire } from "@/lib/data/planner";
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
  // Hide the questions until the saved plan is read only when this browser has one (Dulan, 2026-12-10): without
  // JavaScript, or with nothing saved, the first question shows at once.
  const wait = `try{var v=localStorage.getItem("mfsl-kotiya");if(v&&v.length>2)document.head.insertAdjacentHTML("beforeend","<style>.kwait{visibility:hidden}</style>")}catch(e){}`; // i18n-ignore
  return <main className="bg-card"><script dangerouslySetInnerHTML={{ __html: wait }} /><Planner wire={plannerWire(data)} preset={{ who: one(sp.who), feel: one(sp.feel), trip: one(sp.trip), want: one(sp.want), mon: one(sp.mon) }} /></main>;
}
