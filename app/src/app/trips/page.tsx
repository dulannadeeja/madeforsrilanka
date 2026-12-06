import { CompareBar } from "@/components/trips/Compare";
import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getCatalog } from "@/lib/data/catalog";
import { AllTrips } from "@/components/trips/AllTrips";
import { KotiyaBox } from "@/components/trips/KotiyaBox";
import { canonical } from "@/lib/seo/site-map";

export const revalidate = 86400;
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Trips");
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: canonical("/trips") };
}

export default async function TripsPage() {
  const t = await getTranslations("Trips");
  const { trips, groups, seasonTypes, monthNotes } = await getCatalog();
  return (
    <main className="bg-card"><div className="mx-auto max-w-[1280px] px-4 pb-16 pt-4">
      <h1 className="text-[clamp(34px,5vw,56px)] font-medium leading-tight tracking-[-0.03em]">{t("title")}</h1>
      <p className="mt-1.5 text-lead text-mute">{t.rich("lead", { link: (x) => <Link href="/car-hire" className="py-[11px] underline underline-offset-4">{x}</Link> })}</p>
      <KotiyaBox />
      <AllTrips trips={trips} groups={groups} seasonTypes={seasonTypes} monthNotes={monthNotes} />
      <CompareBar />
    </div></main>
  );
}
