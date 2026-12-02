import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCatalog } from "@/lib/data/catalog";
import { formatMoney } from "@/lib/pricing/currency";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TripCard } from "@/components/trips/TripCard";
import { HeroVideo } from "@/components/home/HeroVideo";
import { WhoComing } from "@/components/home/WhoComing";
import { CompareDay } from "@/components/home/CompareDay";
import { DollarCalc } from "@/components/home/DollarCalc";
import { DreamBoard } from "@/components/home/DreamBoard";
import { RealTrips } from "@/components/home/RealTrips";
import homeData from "@/content/home-data.json";
import { getFleet } from "@/lib/data/fleet";
import { getThings } from "@/lib/data/things";
import { get } from "@/lib/pricing";
import { GuideCard, CarCard } from "@/components/crew/FleetCards";

export const revalidate = 300;
export const metadata: Metadata = { title: "MadeForSriLanka · Private Sri Lanka tours with a driver-guide" };

const Sec = ({ id, white, children }: { id?: string; white?: boolean; children: React.ReactNode }) => (
  <section id={id} className={white ? "bg-card py-14 md:py-20" : "py-14 md:py-20"}><div className="mx-auto max-w-[1280px] px-4">{children}</div></section>
);
const H2 = ({ children, center }: { children: React.ReactNode; center?: boolean }) => <h2 className={`text-[clamp(30px,4.2vw,48px)] font-medium leading-[1.05] tracking-[-0.03em] ${center ? "text-center" : ""}`}>{children}</h2>;
const Lead = ({ children }: { children: React.ReactNode }) => <p className="mt-2 max-w-[62ch] text-lead text-mute">{children}</p>;

/** Home (website/fresh-short.html; order and sizes from easy-plan, Dulan 2026-12-01). Key sections first. */
export default async function Home() {
  const { trips, groups, settings } = await getCatalog();
  const { guides, cars } = await getFleet();
  const falls = (await getThings()).things.find((x) => x.id === "falls");
  const by = Object.fromEntries(trips.map((t) => [t.slug, t]));
  const loved = (groups.find((g) => g.isMostLoved)?.tripSlugs ?? []).map((s) => by[s]).filter(Boolean);
  const lead = by["the-classic"];
  const picks = Object.fromEntries(homeData.who.map((w) => [w.trip, by[w.trip] && { name: by[w.trip].name, nights: by[w.trip].nights, totalFor2: by[w.trip].totalFor2.Simple }]).filter(([, v]) => v));

  return (
    <main>
      {/* 1 Hero */}
      <section className="mx-auto max-w-[1280px] px-4 pt-2 text-center">
        <h1 className="mx-auto max-w-[15ch] text-[clamp(42px,5.6vw,80px)] font-medium leading-[.95] tracking-[-0.04em]">Sri Lanka without the tourist traps.</h1>
        <p className="mx-auto mt-4 max-w-[52ch] text-lead text-mute">Private trips with your own driver-guide, planned by our local crew, not a call centre. Every price shown before you book.</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1.5">{["No commission stops", "Same driver-guide all trip", "Change the plan as you go"].map((c) => <li key={c} className="flex items-center gap-1.5"><Icon name="tick" />{c}</li>)}</ul>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/plan" className="inline-flex min-h-16 max-w-full items-center gap-3 rounded-full bg-lime py-2.5 pl-2.5 pr-5 text-left">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white"><Image src="/img/kotiya-head.svg" alt="" width={38} height={38} /></span>
            <span className="grid"><b className="text-lg font-semibold">Plan my trip with Kotiya</b><small className="text-small">2 minutes · a few simple questions</small></span><Icon name="chev" />
          </Link>
          <ButtonLink href="#trips" variant="outline" large>See trips <Icon name="down" size={16} /></ButtonLink>
        </div>
        <p className="mt-3 text-small text-mute">Book only when you love it</p>
        <p className="mt-1"><Link href="/things-to-do" className="inline-flex min-h-[44px] items-center gap-1 font-medium">Already in Sri Lanka? Day trips from your hotel <Icon name="chev" size={16} /></Link></p>
        <div className="relative"><HeroVideo />
          {lead && <div className="absolute bottom-4 right-4 hidden rounded-[20px] bg-lime p-4 text-left md:block"><div className="text-small font-semibold">{lead.name} · {lead.nights} nights · for 2</div><div className="text-[28px] font-medium tabular-nums">{formatMoney(lead.totalFor2.Simple)}</div><small className="text-small">Car, driver-guide, hotels and tickets.</small></div>}
        </div>
      </section>

      {/* 2 Most loved trips (mockup favRow: a swipe row on phones, a grid from 600 px) */}
      <Sec id="trips" white>
        <H2 center>Ready trips</H2>
        <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[14px] text-mute">
          {([["car", "Airport pickup"], ["user", "Same driver-guide all trip"], ["undo", "Move dates once, free"], ["tick", "Book here: free village cooking lunch"]] as const).map(([ic, t], i) => (
            <span key={t} className="inline-flex items-center gap-1">{i > 0 && <i className="mr-1.5 size-1 rounded-full bg-sand" aria-hidden />}<Icon name={ic} size={14} />{t}</span>))}
        </p>
        <h3 className="mt-5 text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">Most loved</h3>
        <p className="mt-1 text-[14.5px] text-mute">Five trips most first-time visitors look for. Change any of them.</p>
        <div className="-mx-4 mt-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1.5 pt-0.5 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:p-0 lg:grid-cols-3">
          {loved.map((t) => <div key={t.slug} className="flex shrink-0 basis-[84%] snap-start sm:basis-auto [&>article]:w-full"><TripCard trip={t} /></div>)}
        </div>
        <h3 className="mt-7 text-[20px] font-medium leading-tight">Or find yours</h3>
        <div className="mt-4 text-center"><ButtonLink href="/trips" variant="ink" large chevron>See all ready trips</ButtonLink></div>
      </Sec>

      {/* 3 Who's coming */}
      <Sec id="vibes"><H2 center>Who&apos;s coming?</H2><p className="mx-auto mt-2 max-w-[62ch] text-center text-mute">Pick one. Kotiya shows your kind of trip.</p><div className="mt-4 sm:mt-6"><WhoComing who={homeData.who} picks={picks} /></div></Sec>

      {/* 4 Why us */}
      <Sec id="why" white>
        <div className="text-center"><H2 center>0 shop stops.<br />Not one, ever.</H2><p className="mx-auto mt-3 max-w-[60ch] text-lead text-mute">Most Sri Lanka tours run the same fixed route for every guest, stop where the commission is, and drive past everything else. We plan it the way we travel our own island.</p></div>
        <CompareDay />
        <h3 className="mb-[18px] mt-14 text-center text-[clamp(22px,2.4vw,28px)] font-medium leading-[1.15] tracking-[-0.025em]">The kind of stops we make instead</h3>
        <p className="mx-auto -mt-2 mb-[18px] max-w-[52ch] text-center text-mute">Places most tourists never find, time with the people who live there, and simple fun along the way.</p>
        <div className="-mx-4 mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-1.5 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-3 md:overflow-visible md:p-0">
          {[["Lunch and stories with a local family", "Rice and curry on banana leaves, tea after, and maybe a street cricket game with the neighbours.", "kandy-main"], ["A waterfall most tourists never find", "The coach drives past. We take the track, walk ten minutes, and jump in.", "hero_tea_estate"], ["Floating down a quiet river on a tube", "Warm water, jungle on both banks, life jacket on, and nothing to do but drift.", "beach-sunset"]].map(([t, d, img]) => (
            <figure key={t} className="m-0 grid shrink-0 basis-[68%] snap-start content-start gap-1.5 rounded-[20px] bg-page p-1.5 md:basis-auto md:gap-2.5 md:rounded-[26px] md:p-2"><div className="relative aspect-[16/10] overflow-hidden rounded-[15px] md:aspect-[4/3] md:rounded-[20px]"><Image src={`/img/${img}.jpg`} alt="" fill sizes="(min-width: 768px) 33vw, 70vw" className="object-cover" /><span className="absolute left-2 top-2 rounded-full bg-ink/65 px-2 py-1 text-[14px] text-white md:left-2.5 md:top-2.5">Placeholder photo</span></div><figcaption className="grid gap-0.5 px-2 pb-2 pt-0.5 md:gap-1 md:px-2.5 md:pb-2.5"><b className="text-[16px] font-medium leading-tight tracking-[-0.02em] md:text-[19px]">{t}</b><span className="line-clamp-3 text-[14px] leading-[1.4] text-mute md:text-[15px]">{d}</span></figcaption></figure>
          ))}
        </div>
        <p className="mt-4 text-center text-small text-mute">Just three examples. Every trip gets its own stops, picked around what you love.</p>
      </Sec>

      {/* 5 How it works */}
      <Sec id="how">
        <H2>How it works</H2>
        <ol className="mt-6 grid gap-4 md:grid-cols-4">
          {[["Tell us what you like", "A few quick questions with Kotiya, about two minutes. No sign-up."], ["See your trip and price", "A day-by-day route on a real map, with every cost shown. Change anything; the price follows."], ["Book when you love it", "A 30% deposit, the rest on arrival. Then change any day, even on the road."], ["Met at the airport", "Your driver-guide waits at arrivals and stays with you all trip. Real people from our crew answer within an hour, 7am–10pm. 24/7 once your trip starts."]].map(([t, d], i) => (
            <li key={t} className="rounded-[24px] bg-card p-5"><span className="grid size-10 place-items-center rounded-full bg-lime font-semibold">{i + 1}</span><b className="mt-3 block text-lead font-semibold">{t}</b><p className="mt-1 text-mute">{d}</p></li>
          ))}
        </ol>
        <div className="mt-6"><ButtonLink href="/plan" large chevron>Plan my trip with Kotiya</ButtonLink></div>
      </Sec>

      {/* 6 Crew + 7 driver-guides and cars */}
      <Sec id="crew" white>
        <H2>Three island insiders. We plan, we drive, we answer.</H2>
        <Lead>We&apos;re locals who still explore our own island. The best places we find go straight into your trip, so no two of our trips are the same.</Lead>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[["Plans your route", "Builds your days and answers your messages before the trip"], ["Looks after you on the road", "Drives, guides and changes the plan with you"], ["Built the trip planner", "Keeps prices honest and the trip page up to date"]].map(([r, d]) => (
            <article key={r} className="overflow-hidden rounded-[24px] bg-page"><div className="grid aspect-[4/3] place-items-center bg-tint text-mute">Real photo here</div><div className="p-4"><b className="font-semibold">Partner name</b><span className="block text-small text-mute">{r}</span><p className="mt-1">{d}</p></div></article>
          ))}
        </div>
        <h3 className="mt-12 text-[26px] font-medium">Meet your driver-guides and cars</h3><p className="text-mute">Real people, comfortable cars. Sample cards until real photos arrive.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">{guides.map((g) => <GuideCard key={g.id} g={g} small />)}</div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">{cars.filter((c) => !c.onRequest).slice(0, 3).map((c) => <CarCard key={c.id} c={c} small />)}</div>
        <p className="mt-4 font-semibold">Your own route? Hire a car and driver-guide by the day.</p>
        <div className="mt-4 flex flex-wrap gap-3"><ButtonLink href="/crew" variant="outline" chevron>Meet our crew</ButtonLink><ButtonLink href="/car-hire" chevron>Hire a car and driver-guide by the day</ButtonLink></div>
      </Sec>

      {/* 8 Before you fly */}
      <Sec id="basics">
        <H2>Before you fly</H2><Lead>The four things guests ask us most. Short answers here, full guides written by us.</Lead>
        <div className="mt-6 grid gap-2">
          {[["Do I need a visa?", "Most visitors apply online for an ETA before they fly. Check the official government site for your country."], ["How do we get around?", "In your own private car or van, with your driver-guide, the whole trip. No buses, no strangers."], ["When is the best time to go?", "December to April for the south, west and hills; June to September for the east coast. Every trip shows Great / OK / Not ideal for your month."], ["What about money?", "Cards work in most hotels; carry some rupees for small shops and tips. Your trip price is shown in full before you book."]].map(([q, a]) => (
            <details key={q} className="rounded-[20px] bg-card px-5"><summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">{q}<Icon name="down" /></summary><p className="pb-4">{a}</p></details>
          ))}
        </div>
      </Sec>

      {/* Lower sections */}
      <Sec id="dream" white><H2>How do you want to feel?</H2><Lead>Save the ones that call you.</Lead><div className="mt-6"><DreamBoard dream={homeData.dream} /></div></Sec>

      <section id="raptor" className="bg-[#0F0F0B] py-14 text-white md:py-20"><div className="mx-auto max-w-[1280px] px-4">
        <H2>Some roads need a 4×4.</H2>
        <p className="mt-2 max-w-[60ch] text-lead text-white/75">A private 4×4 for your group, with your driver-guide at the wheel. Off the tar road by day, then back to your hotel in comfort.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-[1.4fr_1fr]">
          <div className="relative overflow-hidden rounded-[24px]"><video muted loop playsInline controls preload="none" poster="/vid/raptor-poster.jpg" src="/vid/raptor.mp4" className="aspect-video w-full object-cover" aria-label="Sample film: back roads by 4×4" /><span className="absolute left-3 top-3 rounded-full bg-ink/60 px-2.5 py-0.5 text-small">Sample video</span></div>
          <div className="grid gap-3">
            {falls && <Link href="/things-to-do/falls" className="block rounded-[20px] bg-white/10 p-4"><b className="font-semibold">One day: {falls.name}</b><p className="text-white/75">{falls.timeText} · hotel pickup · {formatMoney(falls.fromPriceUsd)} for 1–2</p></Link>}
            <div className="rounded-[20px] bg-white/10 p-4"><b className="font-semibold">Your whole trip: make any round trip a 4×4 trip</b><p className="text-white/75">Added to your trip price, from {formatMoney(get(settings, "car.upgrade_4x4"))}</p></div>
            <p className="text-small text-white/70">4×4s are limited, so we confirm yours when you book.</p>
          </div>
        </div>
      </div></section>

      <Sec id="dollar"><H2>Where every dollar goes</H2><Lead>First Love, 7 nights. Change the group or the hotels and watch every line move. No hidden lines.</Lead><div className="mt-6"><DollarCalc settings={settings} /></div></Sec>

      <Sec id="real" white>
        <H2>Real trips</H2><Lead>Photos and clips from our guests and our crew.</Lead><div className="mt-6"><RealTrips /></div>
        <h3 className="mt-12 text-[26px] font-medium">Guest reviews</h3>
        <p className="mt-1 rounded-[20px] bg-page p-5">Only real reviews go here, each with its source (Google or TripAdvisor) and a link. We have none to show yet.</p>
      </Sec>
    </main>
  );
}
