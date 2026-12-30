"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { get } from "@/lib/pricing";
import { driveTime, leg, tripFacts } from "@/lib/trips/days";
import { Icon } from "@/components/ui/Icon";
import { useTrip, placeName } from "./context";
import { homeDrive, lastStay } from "./DayList";

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <div className={`rounded-[24px] bg-card p-5 ${className}`}>{children}</div>;
const H3 = ({ children }: { children: React.ReactNode }) => <h3 className="mb-2 flex items-center gap-2 font-semibold">{children}</h3>;
const b = (x: React.ReactNode) => <b>{x}</b>;
const UL = ({ items }: { items: React.ReactNode[] }) => <ul className="grid list-disc gap-1 pl-5">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;

/** "Is this trip right for you?" */
export function FitBox() {
  const T = useTrip(), { t, rows, plan } = T, ti = useTranslations("Trip.Info"), tdr = useTranslations("Drive"), tp = useTranslations("Plan.good");
  const f0 = tripFacts(rows, t.legs, t.coords, { home: false }), last = lastStay(T),
    toExt = T.ext.reduce((a, x, i) => a + (leg(i ? T.ext[i - 1].stop : rows[rows.length - 1]?.to ?? "airport", x.stop, t.legs, t.coords)?.km ?? 0), 0), // to each extension stay in turn (E2)
    toBeach = toExt + T.beachParts.reduce((a, [p], i) => a + (leg(i ? T.beachParts[i - 1][0] : last, p, t.legs, t.coords)?.km ?? 0), 0), // to each beach in turn
    end = homeDrive({ ...T, plan: { ...plan, fly: false } }), // flying on: the same drive, to the airport hotel the day before
    f = { ...f0, km: f0.km + toBeach + (end?.km ?? 0) + (plan.fly ? 15 : 0), depart: end?.minutes ?? null }, hardT = rows.filter((d) => d.effort === "Hard").map((d) => d.title);
  return (
    <Card>
      <h2 className="text-[24px] font-medium tracking-tight">{ti("fitTitle")}</h2>
      <div className="mt-3 grid grid-cols-3 gap-3 tabular-nums">
        <div><b className="text-[26px] font-medium">{f.hard}</b><span className="block text-small text-mute">{ti("hardDays", { n: f.hard })}</span></div>
        <div><b className="text-[26px] font-medium">{f.longest ? driveTime(f.longest.leg.minutes, tdr) : "–"}</b><span className="block text-small text-mute">{f.longest ? ti("longestFrom", { from: placeName(t, f.longest.from), to: placeName(t, f.longest.to) }) : ti("longest")}</span></div>
        <div><b className="text-[26px] font-medium">{ti("km", { km: f.km.toLocaleString("en") })}</b><span className="block text-small text-mute">{ti("byRoad")}</span></div>
      </div>
      <ul className="mt-3 grid list-disc gap-1 pl-5">
        {(() => { // airport drives apart from the longest drive (Dulan, 2026-12-06)
          const x = [f.arrive ? tp("airArrive", { time: driveTime(f.arrive, tdr) }) : "", f.depart ? tp("airDepart", { time: driveTime(f.depart, tdr) }) : ""].filter(Boolean);
          return x.length > 0 && <li>{ti.rich("airport", { b, label: ti(x.length > 1 ? "airTwo" : "airOne"), list: x.length > 1 ? tp("both", { a: x[0], b: x[1] }) : x[0] })}</li>; })()}
        {t.pickThisIf && <li>{ti.rich("goodIf", { b, text: t.pickThisIf })}</li>}
        {hardT.length ? <li>{ti.rich("hard", { b, list: hardT.slice(0, 3).join(" · "), after: plan.mob ? ti("hardMob") : ti("hardEasier") })}</li> : <li>{ti.rich("noHard", { b })}</li>}
        {t.gentle && t.gentle.slug !== t.slug && f.hard > 1 && <li>{ti.rich("other", { b, name: t.gentle.name, link: (x) => <Link href={`/trips/${t.gentle!.slug}`} className="tap underline">{x}</Link> })}</li>}
      </ul>
    </Card>
  );
}

export function Included() {
  const { plan } = useTrip(), ti = useTranslations("Trip.Info");
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Card><H3><Icon name="tick" /> {ti("included.title")}</H3><UL items={[ti("included.guide"), ...(plan.own ? [] : [ti("included.hotels")]), ti("included.tickets"), ti("included.pickup"), ti("included.room"), ti("included.help")]} /></Card>
      <Card><H3><Icon name="close" /> {ti("notIncluded.title")}</H3><UL items={[ti("notIncluded.meals"), ti("notIncluded.extras"), ...(plan.own ? [ti("notIncluded.own")] : []), ti("notIncluded.tips"), ti("notIncluded.visa"), ti("notIncluded.insurance")]} /></Card>
    </div>
  );
}

export function GuideBox() {
  const ti = useTranslations("Trip.Info.guide");
  const { plan } = useTrip(), solo = plan.style === "Solo" || plan.adults === 1, fam = plan.style === "Family" || plan.kids.length > 0;
  return (
    <Card>
      <H3>{ti("title")}</H3>
      <p className="text-mute">{ti.rich("links", { crew: (x) => <Link href="/crew" className="tap underline">{x}</Link>, hire: (x) => <Link href="/car-hire" className="tap underline">{x}</Link> })}</p>
      <div className="mt-2"><UL items={[ti("l1"), ti("l2"), ti("l3"), ti("l4")]} /></div>
      {(solo || fam) && <p className="mt-2">{solo ? ti("alone") : ti("kids")} <Link href="/safety" className="tap underline">{ti("safety")}</Link></p>}
    </Card>
  );
}

export function GoodToKnow() {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const { t } = useTrip(), s = t.settings, ti = useTranslations("Trip.Info");
  const Q = (["private", "hotels", "slower", "rain", "temples", "veg", "tips", "own", "shops"] as const).map((k) => [
    ti(`q.${k}.q`),
    k === "own" ? ti("q.own.a", { price: formatMoney(get(s, "driver.stay_per_night")), km: get(s, "own_hotels.free_km") }) : ti(`q.${k}.a` as "q.private.a"),
  ]);
  return (
    <section id="tgood" className="scroll-mt-40">
      <h2 className="text-[30px] font-medium tracking-tight">{ti("good.title")}</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <Card><H3>{ti("good.paying")}</H3><UL items={[ti("good.deposit", { n: get(s, "booking.deposit_percent") }), ti("good.rest"), ti("good.early"), ti("good.hold")]} /></Card>
        <Card><H3>{ti("good.cancel")}</H3><UL items={[ti("good.c1"), ti("good.c2"), ti("good.c3"), ti("good.c4"), ti("good.c5")]} /></Card>
        <Card><H3>{ti("good.before")}</H3><UL items={[ti("good.b1"), ti("good.b2")]} /></Card>
      </div>
      <h3 className="mt-6 font-semibold">{ti("good.questions")}</h3>
      <div className="mt-1">{Q.map(([q, a]) => (
        <details key={q} className="border-b border-line"><summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">{q}<Icon name="down" /></summary><p className="pb-4">{a}</p></details>
      ))}</div>
    </section>
  );
}
