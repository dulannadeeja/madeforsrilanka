import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getThings } from "@/lib/data/things";
import { ThingsBrowser } from "@/components/things/ThingsBrowser";
import { pinsOf } from "@/lib/things-pins";
import { PlaceTiles } from "@/components/things/PlaceTiles";
import { PinMap } from "@/components/ui/PinMap";
import data from "@/content/things-data.json";

export const revalidate = 300;
export const metadata: Metadata = { title: "Things to do in Sri Lanka: day trips with hotel pickup · MadeForSriLanka",
  description: "Leopards, whales, rock palaces and tea hills. Day trips with hotel pickup, or add them to your trip. Picked by locals, every price shown." };

/** Things to do (website/fresh-short.html #things-to-do; step 5 part 3). */
export default async function Page() {
  const d = await getThings(), X = d.things;
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-28 pt-6">
      <h1 className="text-[clamp(36px,4.6vw,60px)] font-medium leading-[1] tracking-[-0.03em]">Things to do</h1>
      <p className="mt-2 text-lead text-mute">Day trips and extras, picked by locals.</p>
      <div className="mt-[18px] grid gap-3 md:grid-cols-[1fr_1.6fr] md:gap-6">
        <div>
          <h2 className="text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">Everything on one map</h2>
          <p className="mt-1 text-[14.5px] text-mute">Tap a pin to see it. Prices are for 1–2 people.</p>
          <ul className="mt-4 hidden gap-2 tabular-nums md:grid">
            <li><b className="text-[26px] font-medium">{X.length}</b> things to do</li>
            <li><b className="text-[26px] font-medium">{X.filter((x) => x.isDayTrip).length}</b> day trips with hotel pickup</li>
            <li><b className="text-[26px] font-medium">{X.filter((x) => x.kids).length}</b> good with kids</li>
          </ul>
        </div>
        <PinMap pins={pinsOf(X)} ariaLabel="Map of the things to do in Sri Lanka" className="h-[340px] overflow-hidden rounded-[20px] bg-[#EEF1E6] shadow-[0_0_0_1px_var(--color-line)] sm:h-[min(52vh,460px)] sm:rounded-[24px]" />
      </div>
      <ThingsBrowser things={X}>
        {d.areas.length > 0 && <section className="mt-6 sm:mt-[30px]">
          <h2 className="text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">Explore by area</h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5">{d.areas.map((a) => (
            <Link key={a.slug} href={`/things-to-do/area/${a.slug}`} className="relative grid min-h-[86px] items-end overflow-hidden rounded-[14px] p-2.5 text-white sm:min-h-[200px] sm:rounded-[24px] sm:p-4">
              {a.image && <Image src={`/img/${a.image}.jpg`} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />}
              <span className="absolute inset-0 bg-gradient-to-t from-ink/75 to-transparent" />
              <span className="relative"><b className="block text-[15px] font-medium leading-tight sm:text-[20px]">{a.name}</b><small className="text-[14px]">{d.inArea(a).length} things to do</small></span>
            </Link>))}</div>
        </section>}
        <section className="mt-6 sm:mt-[30px]">
          <div className="flex items-baseline justify-between gap-3"><h2 className="text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">Places to visit</h2>
            <Link href="/places" className="inline-flex min-h-[44px] items-center font-medium underline underline-offset-4">See all {d.pages.length}</Link></div>
          <PlaceTiles list={data.placesToVisit.filter((id) => d.places[id]?.isPage).map(d.card)} />
        </section>
      </ThingsBrowser>
    </div>
  );
}
