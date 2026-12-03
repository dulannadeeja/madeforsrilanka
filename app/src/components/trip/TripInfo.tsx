"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import Link from "next/link";
import { get } from "@/lib/pricing";
import { driveTime, tripFacts } from "@/lib/trips/days";
import { Icon } from "@/components/ui/Icon";
import { useTrip, placeName } from "./context";

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <div className={`rounded-[24px] bg-card p-5 ${className}`}>{children}</div>;
const H3 = ({ children }: { children: React.ReactNode }) => <h3 className="mb-2 flex items-center gap-2 font-semibold">{children}</h3>;
const UL = ({ items }: { items: React.ReactNode[] }) => <ul className="grid list-disc gap-1 pl-5">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;

/** "Is this trip right for you?" */
export function FitBox() {
  const { t, rows, plan } = useTrip();
  const f = tripFacts(rows, t.legs, t.coords), hardT = rows.filter((d) => d.effort === "Hard").map((d) => d.title);
  return (
    <Card>
      <h2 className="text-[24px] font-medium tracking-tight">Is this trip right for you?</h2>
      <div className="mt-3 grid grid-cols-3 gap-3 tabular-nums">
        <div><b className="text-[26px] font-medium">{f.hard}</b><span className="block text-small text-mute">hard day{f.hard === 1 ? "" : "s"}</span></div>
        <div><b className="text-[26px] font-medium">{f.longest ? driveTime(f.longest.leg.minutes) : "–"}</b><span className="block text-small text-mute">longest drive{f.longest ? `, ${placeName(t, f.longest.from)} to ${placeName(t, f.longest.to)}` : ""}</span></div>
        <div><b className="text-[26px] font-medium">{f.km.toLocaleString("en")} km</b><span className="block text-small text-mute">by road, about</span></div>
      </div>
      <ul className="mt-3 grid list-disc gap-1 pl-5">
        {t.pickThisIf && <li><b>Good for you if</b> {t.pickThisIf}</li>}
        {hardT.length ? <li><b>Hard days:</b> {hardT.slice(0, 3).join(" · ")}. Steps, heat or an early start. {plan.mob ? "We set an easier choice on each one." : "Need it easier? Tick “Easy walking” and we change those days."}</li> : <li><b>No hard days.</b> Short walks only.</li>}
        {t.gentle && t.gentle.slug !== t.slug && f.hard > 1 && <li><b>Pick another trip if</b> you want no climbs and short drives. <Link href={`/trips/${t.gentle.slug}`} className="tap underline">See {t.gentle.name}</Link>.</li>}
      </ul>
    </Card>
  );
}

export function Included() {
  const { plan } = useTrip();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Card><H3><Icon name="tick" /> Included</H3><UL items={["Your own private driver-guide, with a car or van, fuel and every km", ...(plan.own ? [] : ["Hotels with breakfast"]), 'Tickets and site guides marked "included"', "Airport pickup and drop-off", "Your driver-guide's room and meals", "Help on WhatsApp, 24/7 during your trip"]} /></Card>
      <Card><H3><Icon name="close" /> Not included</H3><UL items={["Lunch and dinner, unless shown", "Extras you add with +", ...(plan.own ? ["Your hotels (you book them)"] : []), "Tips", "Visa (ETA) and flights", "Travel insurance (you need it)"]} /></Card>
    </div>
  );
}

export function GuideBox() {
  const { plan } = useTrip(), solo = plan.style === "Solo" || plan.adults === 1, fam = plan.style === "Family" || plan.kids.length > 0;
  return (
    <Card>
      <H3>Your private driver-guide</H3>
      <p className="text-mute"><Link href="/crew" className="tap underline">Meet our driver-guides and cars</Link> · or <Link href="/car-hire" className="tap underline">hire one by the day</Link></p>
      <div className="mt-2"><UL items={["Licensed, and checked in person by our crew", "The same person drives and guides you the whole trip", "You see their name and photo before your trip", "Speaks good English. German on request"]} /></div>
      {(solo || fam) && <p className="mt-2">{solo ? "Travelling alone?" : "Travelling with children?"} <Link href="/safety" className="tap underline">Read our safety rules</Link></p>}
    </Card>
  );
}

export function GoodToKnow() {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const { t } = useTrip(), s = t.settings;
  const Q: [string, string][] = [
    ["Is the trip private?", "Yes. Only your group and your driver-guide. No other guests join."],
    ["Can I change the hotels?", "Yes. Change any hotel above, stop by stop. The price updates at once."],
    ["Can it be slower?", "Yes. Add nights with − / +, or tick “Easy walking”. We make hard days easier."],
    ["What if it rains?", "Every day has a rain plan. Your driver-guide changes the order of the day."],
    ["What do I wear at temples?", "Cover shoulders and knees. Take off shoes and hats. A light scarf helps."],
    ["Is vegetarian food easy?", "Yes. Rice and curry has many vegetable dishes. Tell us about any allergy."],
    ["Are tips included?", "No. Tips are up to you."],
    ["Can I book my own hotels?", `Yes. Choose “I'll book my own” under Where you stay. We add the driver-guide's stay (${formatMoney(get(s, "driver.stay_per_night"))} a night). Send us your hotels up to 14 days before you arrive. Hotels more than about ${get(s, "own_hotels.free_km")} km from a stop may add a small driving cost; we tell you before you pay.`],
    ["Do you stop at shops?", "No. 0 shop stops, unless you ask."],
  ];
  return (
    <section id="tgood" className="scroll-mt-40">
      <h2 className="text-[30px] font-medium tracking-tight">Good to know</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <Card><H3>Paying</H3><UL items={[`${get(s, "booking.deposit_percent")}% deposit to book`, "The rest when you arrive", "Book at least 14 days before you arrive", "Each quote holds its price for 7 days"]} /></Card>
        <Card><H3>Changes and cancelling</H3><UL items={["Full refund if you cancel 30 or more days before, minus payment fees", "15–29 days before: half the deposit is kept", "Under 15 days, or not showing up: the deposit is kept", "Move your dates once, free: until 30 days before, to a date within 12 months (price differences apply)", "Change any day, even on the road"]} /></Card>
        <Card><H3>Before you fly</H3><UL items={["Most visitors need an ETA (an online visa). Apply before you fly", "Travel insurance: you need it"]} /></Card>
      </div>
      <h3 className="mt-6 font-semibold">Questions</h3>
      <div className="mt-1">{Q.map(([q, a]) => (
        <details key={q} className="border-b border-line"><summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">{q}<Icon name="down" /></summary><p className="pb-4">{a}</p></details>
      ))}</div>
    </section>
  );
}
