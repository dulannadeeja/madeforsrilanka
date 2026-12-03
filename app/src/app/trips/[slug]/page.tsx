import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTripDetail } from "@/lib/data/trip";
import { getCatalog } from "@/lib/data/catalog";
import { TripView } from "@/components/trip/TripView";

export const revalidate = 300;
export async function generateStaticParams() { return (await getCatalog()).trips.map((t) => ({ slug: t.slug })); }

const weeks = (n: number) => { const d = n + 1; return d >= 14 && d <= 15 ? "2-week" : d >= 21 && d <= 22 ? "3-week" : d >= 28 && d <= 29 ? "4-week" : `${d}-day`; };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = await getTripDetail((await params).slug);
  if (!t || "redirect" in t) return {};
  return {
    // Google title: the plain name (Dulan, 2026-12-03); older trips without one keep the long title.
    title: t.plainName ? `${t.plainName} | MadeForSriLanka` : `Sri Lanka ${weeks(t.nights)} itinerary with a private driver · ${t.name} · MadeForSriLanka`,
    description: `${t.plainName ? `${t.plainName} (${t.name})` : t.name}: ${t.nights} nights, ${t.plainLine ?? ""}. Your own driver-guide, every price shown, change any day.`.replace(", .", "."),
  };
}

/** A trip page: day plan, map, hotels and the price that follows every change (step 5 part 2). */
export default async function TripPage({ params }: { params: Promise<{ slug: string }> }) {
  const t = await getTripDetail((await params).slug);
  if (!t) notFound();
  if ("redirect" in t) permanentRedirect(`/trips/${t.redirect}`);
  return <TripView t={t} />;
}
