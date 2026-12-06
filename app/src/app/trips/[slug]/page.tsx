import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getTripDetail } from "@/lib/data/trip";
import { getCatalog } from "@/lib/data/catalog";
import { TripView } from "@/components/trip/TripView";
import { canonical } from "@/lib/seo/site-map";

export const revalidate = 86400;
export async function generateStaticParams() { return (await getCatalog()).trips.map((t) => ({ slug: t.slug })); }

/** Trip length for the long title: 2, 3 or 4 weeks, else the days. */
const weeks = (n: number): { key: "weeks" | "days"; n: number } => { const d = n + 1; const w = d >= 14 && d <= 15 ? 2 : d >= 21 && d <= 22 ? 3 : d >= 28 && d <= 29 ? 4 : 0; return w ? { key: "weeks", n: w } : { key: "days", n: d }; };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = await getTripDetail((await params).slug);
  if (!t || "redirect" in t) return {};
  const m = await getTranslations("Trip.meta"), w = weeks(t.nights);
  const name = t.plainName ? m("nameBoth", { plain: t.plainName, name: t.name }) : t.name;
  return {
    alternates: canonical(`/trips/${t.slug}`),
    // Google title: the plain name (Dulan, 2026-12-03); older trips without one keep the long title.
    title: t.plainName ? m("title", { plain: t.plainName }) : m("titleLong", { length: m(w.key, { n: w.n }), name: t.name }),
    description: t.plainLine ? m("description", { name, nights: t.nights, line: t.plainLine }) : m("descriptionNoLine", { name, nights: t.nights }),
  };
}

/** A trip page: day plan, map, hotels and the price that follows every change (step 5 part 2). */
export default async function TripPage({ params }: { params: Promise<{ slug: string }> }) {
  const t = await getTripDetail((await params).slug);
  if (!t) notFound();
  if ("redirect" in t) permanentRedirect(`/trips/${t.redirect}`);
  return <TripView t={t} />;
}
