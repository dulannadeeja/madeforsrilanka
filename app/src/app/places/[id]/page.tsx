import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getThings, type TripUse } from "@/lib/data/things";
import { driveTime } from "@/lib/trips/days";
import { PhotoGallery } from "@/components/ui/PhotoGallery";
import { Icon } from "@/components/ui/Icon";
import { ThingCard } from "@/components/things/ThingCard";
import { PlaceTiles } from "@/components/things/PlaceTiles";
import { SeeAllTrips } from "@/components/things/SeeAllTrips";
import { Money } from "@/components/ui/Money";

export const revalidate = 300;
export async function generateStaticParams() { return (await getThings()).pages.map((p) => ({ id: p.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params, p = (await getThings()).places[id];
  return p?.isPage ? { title: `${p.name}, Sri Lanka: best time, how to visit & private tours · MadeForSriLanka`,
    description: `${p.name}: ${p.what ?? ""} Best time, how long, how hard, and private trips that visit it.`.slice(0, 155) } : {};
}

const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="mb-2.5 mt-[34px] scroll-mt-24 text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">{children}</h2>;

/** A place page (tripadvisor-plan.md §1, mockup place(); step 5 part 3). No ticket prices or opening hours: nothing that goes out of date. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, d = await getThings(), P = d.places[id];
  if (!P?.isPage) notFound();
  const homeId = P.parentId ?? id, home = d.places[homeId];
  // Trips: tickets included > can add it > a night here (the mockup's plTrips).
  const trips: TripUse[] = d.trips.map((trip) => {
    const u = d.use[trip.slug], x = P.parentId ? P.thingsToDo : [];
    const how = x.some((i) => u.included.has(i)) ? "Included" : x.some((i) => u.adds.has(i)) ? "You can add it" : u.stays.has(homeId) ? (P.parentId ? `Stays in ${home.name}` : "Stays here") : "";
    return { trip, how };
  }).filter((r) => r.how).sort((a, b) => ({ Included: 0, "You can add it": 1 }[a.how] ?? 2) - ({ Included: 0, "You can add it": 1 }[b.how] ?? 2) || a.trip.nights - b.trip.nights);
  const X = P.thingsToDo.map((i) => d.things.find((x) => x.id === i)).filter((x) => !!x);
  const sib = home.alsoHere.filter((k) => k !== id && d.places[k]?.isPage).concat(P.parentId && P.parentId !== id ? [P.parentId] : []);
  const near = d.coords[homeId] ? d.pages.filter((p) => !p.parentId && p.id !== homeId && d.coords[p.id]).map((p) => ({ id: p.id, L: d.leg(homeId, p.id) }))
    .filter((r) => r.L).sort((a, b) => a.L!.minutes - b.L!.minutes).slice(0, 3) : [];
  const facts: [string, string | null][] = [["Best time of day", P.bestTimeOfDay], ["Best months", P.bestMonths], ["How long", P.howLong], ["How hard", P.howHard],
    ...((P.templeDress || (home.templeDress && !P.parentId)) ? [["What to wear", "Cover shoulders and knees. Shoes and hats off in temples."] as [string, string]] : [])];
  const chips: [string, string, number][] = [["trips", "Trips", trips.length], ["do", "Things to do", X.length], ["also", "Also here", sib.length], ["near", "Nearby", near.length]];
  return (
    <div className="mx-auto max-w-[1080px] px-4 pb-24 pt-4">
      <Link href="/places" className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> All places</Link>
      <div className="my-3.5"><PhotoGallery wide photos={P.images.map((m) => ({ src: `/img/${m}.jpg` }))} label="Sample photos of the area" /></div>
      <h1 className="mt-1 text-[clamp(32px,6vw,52px)] font-medium leading-[1] tracking-[-0.03em]">{P.name}</h1>
      <p className="mb-2.5 mt-1.5 flex flex-wrap items-center gap-1.5 text-mute"><Icon name="pin" size={16} />{P.parentId && <>In <Link href={`/places/${homeId}`} className="tap underline">{home.name}</Link> · </>}{P.area ?? home.area}, Sri Lanka</p>
      {P.what && <p className="max-w-[62ch] text-[17px]">{P.what}</p>}
      {P.more && <details className="mt-2 max-w-[62ch]"><summary className="inline-flex min-h-[44px] cursor-pointer items-center font-medium underline">Read more</summary><p>{P.more}</p></details>}
      <dl className="my-4 grid grid-cols-2 gap-2.5 min-[561px]:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex gap-2.5 rounded-[16px] bg-card p-2.5 shadow-[0_0_0_1px_var(--color-line)] min-[561px]:p-3"><Icon name="tick" className="mt-0.5 shrink-0" /><span className="grid gap-0.5 text-[14.5px]"><dt className="font-semibold">{k}</dt><dd>{v}</dd></span></div>)}</dl>
      <nav aria-label="On this page" className="my-1.5 flex flex-wrap gap-2">{chips.filter(([, , n]) => n).map(([k, l, n]) => <a key={k} href={`#${k}`} className="inline-flex min-h-[44px] items-center rounded-full px-4 text-[14.5px] font-semibold shadow-[inset_0_0_0_1.5px_var(--color-ink)]">{l} ({n})</a>)}</nav>

      {trips.length > 0 && <>
        <H2 id="trips">Our trips that visit {P.name}</H2>
        <SeeAllTrips count={trips.length}>{trips.map(({ trip: t, how }) => (
          <Link key={t.slug} href={`/trips/${t.slug}`} className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-3 border-b border-line pb-2.5">
            <span className="relative h-20 w-24 overflow-hidden rounded-[12px] bg-tint">{t.image && <Image src={`/img/${t.image}.jpg`} alt="" fill sizes="80px" className="object-cover" />}</span>
            <span className="grid min-w-0 gap-[3px]"><b className="font-semibold">{t.name}</b><small className="text-[14px] text-mute">{t.nights} nights · {t.nights + 1} days · <em className="font-semibold not-italic text-ink">{how}</em></small><span className="tabular-nums">from <Money usd={t.from.Simple} /> per person</span></span>
          </Link>))}</SeeAllTrips>
        <p className="mt-2 text-small text-mute">Prices for 2 people with Simple hotels.</p>
      </>}
      {X.length > 0 && <><H2 id="do">Things to do here</H2><div className="mt-3 grid grid-cols-2 gap-x-2.5 gap-y-[18px] sm:grid-cols-3 sm:gap-x-3.5 sm:gap-y-[22px] lg:grid-cols-4">{X.map((x) => <ThingCard key={x.id} x={x} />)}</div></>}
      {sib.length > 0 && <><H2 id="also">Also in {home.name}</H2><PlaceTiles list={sib.map(d.card)} /></>}
      {near.length > 0 && <><H2 id="near">Nearby places</H2><PlaceTiles list={near.map((r) => d.card(r.id))} line={(p) => `About ${driveTime(near.find((r) => r.id === p.id)!.L!.minutes)} by road`} /></>}
      <p className="mt-8 text-small text-mute">General guide. Times and seasons can change; your driver-guide plans each day with you.</p>
    </div>
  );
}
