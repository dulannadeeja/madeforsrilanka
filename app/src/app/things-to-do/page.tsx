import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getThings } from "@/lib/data/things";
import { getDb } from "@/lib/data/db";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { loadPublishedKnowledge } from "@/lib/kotiya/knowledge/publish";
import { rankThings } from "@/lib/kotiya/serve/thing-rank";
import { ThingsBrowser } from "@/components/things/ThingsBrowser";
import { pinsOf } from "@/lib/things-pins";
import { PlaceTiles } from "@/components/things/PlaceTiles";
import { PinMap } from "@/components/ui/PinMap";
import data from "@/content/things-data.json";
import { canonical } from "@/lib/seo/site-map";

export const revalidate = 86400;
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Things");
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: canonical("/things-to-do") };
}

/** Things to do (website/fresh-short.html #things-to-do; step 5 part 3). */
/** This map starts once the visitor scrolls it into the top three quarters of the screen, not while it only peeks in at the bottom (Dulan, 2026-12-05). */
const MAP_ON_SCROLL = "0px 0px -25% 0px";

export default async function Page() {
  const t = await getTranslations("Things");
  const d = await getThings(), X = d.things;
  // Kotiya 2.0's picks (switchover S7): small copies of the things it plans, so the picks are made in the browser.
  const k = await loadPublishedKnowledge((await getDb()) as unknown as Db), shown = new Set(X.map((x) => x.id));
  const rank = k ? rankThings(Object.values(k.things)).filter((x) => shown.has(x.id)) : [];
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-28 pt-6">
      <h1 className="text-[clamp(36px,4.6vw,60px)] font-medium leading-[1] tracking-[-0.03em]">{t("title")}</h1>
      <p className="mt-2 text-lead text-mute">{t("lead")}</p>
      <ThingsBrowser things={X} rank={rank}>
        {/* Under "Kotiya's picks", so the first cards show first and the map loads when scrolled near (Dulan, 2026-12-05) */}
        <section className="mt-6 grid gap-3 sm:mt-[30px] md:grid-cols-[1fr_1.6fr] md:gap-6">
          <div>
            <h2 className="text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">{t("oneMap")}</h2>
            <p className="mt-1 text-[14.5px] text-mute">{t("mapNote")}</p>
            <ul className="mt-4 hidden gap-2 tabular-nums md:grid">
              <li>{t.rich("count", { n: X.length, b: (x) => <b className="text-[26px] font-medium">{x}</b> })}</li>
              <li>{t.rich("dayTrips", { n: X.filter((x) => x.isDayTrip).length, b: (x) => <b className="text-[26px] font-medium">{x}</b> })}</li>
              <li>{t.rich("kids", { n: X.filter((x) => x.kids).length, b: (x) => <b className="text-[26px] font-medium">{x}</b> })}</li>
            </ul>
          </div>
          <PinMap pins={pinsOf(X)} near={MAP_ON_SCROLL} ariaLabel={t("mapAll")} className="h-[340px] overflow-hidden rounded-[20px] bg-[#EEF1E6] shadow-[0_0_0_1px_var(--color-line)] sm:h-[min(52vh,460px)] sm:rounded-[24px]" />
        </section>
        {d.areas.length > 0 && <section className="mt-6 sm:mt-[30px]">
          <h2 className="text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">{t("byArea")}</h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5">{d.areas.map((a) => (
            <Link key={a.slug} href={`/things-to-do/area/${a.slug}`} className="relative grid min-h-[86px] items-end overflow-hidden rounded-[14px] p-2.5 text-white sm:min-h-[200px] sm:rounded-[24px] sm:p-4">
              {a.image && <Image src={`/img/${a.image}.jpg`} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />}
              <span className="absolute inset-0 bg-gradient-to-t from-ink/75 to-transparent" />
              <span className="relative"><b className="block text-[15px] font-medium leading-tight sm:text-[20px]">{a.name}</b><small className="text-[14px]">{t("areaCount", { n: d.inArea(a).length })}</small></span>
            </Link>))}</div>
        </section>}
        <section className="mt-6 sm:mt-[30px]">
          <div className="flex items-baseline justify-between gap-3"><h2 className="text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">{t("placesToVisit")}</h2>
            <Link href="/places" className="inline-flex min-h-[44px] items-center font-medium underline underline-offset-4">{t("seeAllN", { n: d.pages.length })}</Link></div>
          <PlaceTiles list={data.placesToVisit.filter((id) => d.places[id]?.isPage).map(d.card)} />
        </section>
      </ThingsBrowser>
    </div>
  );
}
