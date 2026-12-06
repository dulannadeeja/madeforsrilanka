import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getThings, type TripUse } from "@/lib/data/things";
import { driveTime } from "@/lib/trips/days";
import { PhotoGallery } from "@/components/ui/PhotoGallery";
import { Icon } from "@/components/ui/Icon";
import { ThingCard } from "@/components/things/ThingCard";
import { PlaceTiles } from "@/components/things/PlaceTiles";
import { SeeAllTrips } from "@/components/things/SeeAllTrips";
import { Money } from "@/components/ui/Money";
import { canonical } from "@/lib/seo/site-map";

export const revalidate = 86400;
export async function generateStaticParams() { return (await getThings()).pages.map((p) => ({ id: p.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params, p = (await getThings()).places[id];
  if (!p?.isPage) return {};
  const t = await getTranslations("Places.place");
  return { alternates: canonical(`/places/${id}`), title: t("metaTitle", { name: p.name }), description: t("metaDescription", { name: p.name, what: p.what ?? "" }).slice(0, 155) };
}

const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="mb-2.5 mt-[34px] scroll-mt-24 text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">{children}</h2>;

/** A place page (tripadvisor-plan.md §1, mockup place(); step 5 part 3). No ticket prices or opening hours: nothing that goes out of date. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, d = await getThings(), P = d.places[id];
  if (!P?.isPage) notFound();
  const t = await getTranslations("Places.place"), tdr = await getTranslations("Drive");
  const homeId = P.parentId ?? id, home = d.places[homeId];
  // Trips: tickets included > can add it > a night here (the mockup's plTrips). `how` is the order key, then the text.
  const RANK = { inc: 0, add: 1, in: 2, here: 2 } as const;
  const trips: (TripUse & { rank: number })[] = d.trips.map((trip) => {
    const u = d.use[trip.slug], x = P.parentId ? P.thingsToDo : [];
    const k = x.some((i) => u.included.has(i)) ? "inc" : x.some((i) => u.adds.has(i)) ? "add" : u.stays.has(homeId) ? (P.parentId ? "in" : "here") : null;
    return { trip, rank: k ? RANK[k] : -1, how: k ? t(`how.${k}`, { name: home.name }) : "" };
  }).filter((r) => r.how).sort((a, b) => a.rank - b.rank || a.trip.nights - b.trip.nights);
  const X = P.thingsToDo.map((i) => d.things.find((x) => x.id === i)).filter((x) => !!x);
  const sib = home.alsoHere.filter((k) => k !== id && d.places[k]?.isPage).concat(P.parentId && P.parentId !== id ? [P.parentId] : []);
  const near = d.coords[homeId] ? d.pages.filter((p) => !p.parentId && p.id !== homeId && d.coords[p.id]).map((p) => ({ id: p.id, L: d.leg(homeId, p.id) }))
    .filter((r) => r.L).sort((a, b) => a.L!.minutes - b.L!.minutes).slice(0, 3) : [];
  const facts: [string, string | null][] = [[t("facts.time"), P.bestTimeOfDay], [t("facts.months"), P.bestMonths], [t("facts.long"), P.howLong], [t("facts.hard"), P.howHard],
    ...((P.templeDress || (home.templeDress && !P.parentId)) ? [[t("facts.wear"), t("wear")] as [string, string]] : [])];
  const chips: [string, string, number][] = [["trips", t("chips.trips"), trips.length], ["do", t("chips.do"), X.length], ["also", t("chips.also"), sib.length], ["near", t("chips.near"), near.length]];
  return (
    <div className="mx-auto max-w-[1080px] px-4 pb-24 pt-4">
      <Link href="/places" className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> {t("back")}</Link>
      <div className="my-3.5"><PhotoGallery wide photos={P.images.map((m) => ({ src: `/img/${m}.jpg` }))} label={t("photos")} /></div>
      <h1 className="mt-1 text-[clamp(32px,6vw,52px)] font-medium leading-[1] tracking-[-0.03em]">{P.name}</h1>
      <p className="mb-2.5 mt-1.5 flex flex-wrap items-center gap-1.5 text-mute"><Icon name="pin" size={16} />{P.parentId && t.rich("in", { name: home.name, link: (x) => <Link href={`/places/${homeId}`} className="tap underline">{x}</Link> })}{t("where", { area: P.area ?? home.area ?? "" })}</p>
      {P.what && <p className="max-w-[62ch] text-[17px]">{P.what}</p>}
      {P.more && <details className="mt-2 max-w-[62ch]"><summary className="inline-flex min-h-[44px] cursor-pointer items-center font-medium underline">{t("more")}</summary><p>{P.more}</p></details>}
      <dl className="my-4 grid grid-cols-2 gap-2.5 min-[561px]:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex gap-2.5 rounded-[16px] bg-card p-2.5 shadow-[0_0_0_1px_var(--color-line)] min-[561px]:p-3"><Icon name="tick" className="mt-0.5 shrink-0" /><span className="grid gap-0.5 text-[14.5px]"><dt className="font-semibold">{k}</dt><dd>{v}</dd></span></div>)}</dl>
      <nav aria-label={t("onPage")} className="my-1.5 flex flex-wrap gap-2">{chips.filter(([, , n]) => n).map(([k, l, n]) => <a key={k} href={`#${k}`} className="inline-flex min-h-[44px] items-center rounded-full px-4 text-[14.5px] font-semibold shadow-[inset_0_0_0_1.5px_var(--color-ink)]">{t("chip", { label: l, n })}</a>)}</nav>

      {trips.length > 0 && <>
        <H2 id="trips">{t("trips", { name: P.name })}</H2>
        <SeeAllTrips count={trips.length}>{trips.map(({ trip: r, how }) => (
          <Link key={r.slug} href={`/trips/${r.slug}`} className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-3 border-b border-line pb-2.5">
            <span className="relative h-20 w-24 overflow-hidden rounded-[12px] bg-tint">{r.image && <Image src={`/img/${r.image}.jpg`} alt="" fill sizes="80px" className="object-cover" />}</span>
            <span className="grid min-w-0 gap-[3px]"><b className="font-semibold">{r.name}</b><small className="text-[14px] text-mute">{t("tripLine", { nights: r.nights, days: r.nights + 1 })}<em className="font-semibold not-italic text-ink">{how}</em></small><span className="tabular-nums">{t.rich("from", { money: () => <Money usd={r.from.Simple} /> })}</span></span>
          </Link>))}</SeeAllTrips>
        <p className="mt-2 text-small text-mute">{t("priceNote")}</p>
      </>}
      {X.length > 0 && <><H2 id="do">{t("doHere")}</H2><div className="mt-3 grid grid-cols-2 gap-x-2.5 gap-y-[18px] sm:grid-cols-3 sm:gap-x-3.5 sm:gap-y-[22px] lg:grid-cols-4">{X.map((x) => <ThingCard key={x.id} x={x} />)}</div></>}
      {sib.length > 0 && <><H2 id="also">{t("alsoIn", { name: home.name })}</H2><PlaceTiles list={sib.map(d.card)} /></>}
      {near.length > 0 && <><H2 id="near">{t("near")}</H2><PlaceTiles list={near.map((r) => d.card(r.id))} line={(p) => t("byRoad", { time: driveTime(near.find((r) => r.id === p.id)!.L!.minutes, tdr) })} /></>}
      <p className="mt-8 text-small text-mute">{t("foot")}</p>
    </div>
  );
}
