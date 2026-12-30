import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getCatalog } from "@/lib/data/catalog";
import { Planner, type PlannerWire } from "@/components/planner/Planner";
import { startTrip } from "@/lib/planner";
import { get } from "@/lib/pricing";
import { canonical } from "@/lib/seo/site-map";

export const revalidate = 86400;
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Plan");
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: canonical("/plan") };
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Plan my trip with Kotiya (step 5 part 5). */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [c, sp] = await Promise.all([getCatalog(), searchParams]);
  // the shortest start trip for one adult with Simple hotels, a night (the solo line after "Solo"; sample prices)
  const classic = startTrip(Object.fromEntries(c.trips.map((x) => [x.slug, x])));
  const wire: PlannerWire = {
    soloNight: classic ? Math.round(classic.totalForGroup.one / classic.nights) : 0,
    tripNights: Object.fromEntries(c.trips.map((x) => [x.slug, x.nights])),
    hotelNight: { Simple: get(c.settings, "hotel.Simple.per_room_night"), Boutique: get(c.settings, "hotel.Boutique.per_room_night"), Luxury: get(c.settings, "hotel.Luxury.per_room_night") },
  };
  // Hide the questions until the saved plan is read only when this browser has one (Dulan, 2026-12-10): without
  // JavaScript, or with nothing saved, the first question shows at once.
  const wait = `try{var v=localStorage.getItem("mfsl-kotiya");if(v&&v.length>2)document.head.insertAdjacentHTML("beforeend","<style>.kwait{visibility:hidden}</style>")}catch(e){}`; // i18n-ignore
  return <main className="bg-card"><script dangerouslySetInnerHTML={{ __html: wait }} /><Planner wire={wire} preset={{ who: one(sp.who), feel: one(sp.feel), trip: one(sp.trip), want: one(sp.want), mon: one(sp.mon) }} /></main>;
}
