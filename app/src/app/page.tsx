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
import { Raptor } from "@/components/home/Raptor";
import homeData from "@/content/home-data.json";
import { getFleet } from "@/lib/data/fleet";
import { getThings } from "@/lib/data/things";
import { get } from "@/lib/pricing";
import { GuideCard, CarCard } from "@/components/crew/FleetCards";
import { AskButton, AskLink } from "@/components/site/AskButton";

export const revalidate = 300;
export const metadata: Metadata = { title: "MadeForSriLanka · Private Sri Lanka tours with a driver-guide" };

const Sec = ({ id, white, children }: { id?: string; white?: boolean; children: React.ReactNode }) => (
  <section id={id} className={white ? "bg-card py-14 md:py-20" : "py-14 md:py-20"}><div className="mx-auto max-w-[1280px] px-4">{children}</div></section>
);
const H2 = ({ children, center }: { children: React.ReactNode; center?: boolean }) => <h2 className={`text-[clamp(30px,4.2vw,48px)] font-medium leading-[1.05] tracking-[-0.03em] ${center ? "text-center" : ""}`}>{children}</h2>;
/** The big "Plan my trip with Kotiya" button (mockup .kmain), in the hero and under How it works. */
const KotiyaButton = () => (
  <Link href="/plan" className="inline-flex min-h-16 max-w-full items-center gap-3 rounded-full bg-lime py-2.5 pl-2.5 pr-5 text-left">
    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white"><Image src="/img/kotiya-head.svg" alt="" width={38} height={38} /></span>
    <span className="grid"><b className="text-lg font-semibold">Plan my trip with Kotiya</b><small className="text-small">2 minutes · a few simple questions</small></span><Icon name="chev" />
  </Link>);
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
          <KotiyaButton />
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
      <Sec id="how" white>
        <H2 center>How it works</H2>
        {/* Phones: a slim numbered timeline; from 600 px: boxes (mockup #how, Dulan 2026-11-28) */}
        <ol className="relative mt-3.5 grid sm:mt-[50px] sm:grid-cols-2 sm:gap-3.5 min-[1100px]:grid-cols-4">
          <span aria-hidden className="absolute bottom-[30px] left-[15px] top-[18px] w-0.5 rounded-sm bg-sand sm:hidden" />
          {[["Tell us what you like", "Five quick questions with Kotiya, about two minutes. No sign-up."], ["See your trip and price", "A day-by-day route on a real map, with every cost shown. Change anything; the price follows."], ["Book when you love it", "A 30% deposit, the rest on arrival. Then change any day, even on the road."], ["Met at the airport", "Your driver-guide waits at arrivals and stays with you all trip. Real people from our crew answer WhatsApp within an hour, 7am–10pm. 24/7 once your trip starts."]].map(([t, d], i) => (
            <li key={t} className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-x-3.5 gap-y-px py-[7px] sm:grid-cols-1 sm:content-start sm:gap-2 sm:rounded-[26px] sm:bg-page sm:p-[26px]">
              <span className="row-span-2 grid size-8 place-items-center rounded-full bg-lime text-[14px] font-semibold shadow-[0_0_0_4px_var(--color-card)] sm:row-span-1 sm:mb-3.5 sm:size-11 sm:text-base sm:shadow-none">{i + 1}</span>
              <h3 className="pt-[5px] text-[16.5px] font-medium leading-tight sm:pt-0 sm:text-[22px]">{t}</h3>
              <p className="text-[14px] leading-[1.45] text-mute sm:text-[15.5px]">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-3.5 flex justify-center sm:mt-8"><KotiyaButton /></div>
      </Sec>

      {/* 6 Crew + 7 driver-guides and cars */}
      <Sec id="crew">
        {/* mockup #crew: intro + WhatsApp card on the left, three crew tiles on the right (stacked on phones) */}
        <div className="grid items-center gap-5 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] md:gap-12">
          <div>
            <h2 className="max-w-[14ch] text-[28px] font-medium leading-[1.05] tracking-[-0.03em] sm:text-[clamp(30px,4.2vw,48px)]">Three island insiders. We plan, we drive, we answer.</h2>
            <p className="mt-2 text-[15px] leading-normal text-mute sm:mt-3.5 sm:text-lead">We&apos;re locals who still explore our own island. The best places we find go straight into your trip, so no two of our trips are the same.</p>
            <div className="mt-[22px] flex max-w-[520px] items-end gap-3">
              <span className="relative grid size-[72px] shrink-0 place-items-center rounded-[22px] bg-lime">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/img/kotiya-phones.svg" alt="" className="size-[62px]" />
                <span aria-hidden className="absolute -right-3 -top-3 flex items-center gap-[3px] rounded-[12px_12px_12px_3px] bg-ink px-2 py-[7px]">{[0, 1, 2].map((i) => <i key={i} className="size-[5px] rounded-full bg-lime" />)}</span>
              </span>
              <div className="grid flex-1 gap-2.5 rounded-[22px_22px_22px_6px] bg-card px-4 py-3.5">
                <p className="text-[15.5px] leading-normal"><b className="block font-semibold">Rather talk to a person?</b> Our crew answers on WhatsApp, 7am–10pm.</p>
                <AskButton variant="ink" large={false} className="justify-self-start">WhatsApp our crew</AskButton>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {[["Plans your route", "Builds your days and answers your messages before the trip"], ["Looks after you on the road", "Drives, guides and changes the plan with you"], ["Built the trip planner", "Keeps prices honest and the trip page up to date"]].map(([r, d]) => (
              <article key={r} className="grid content-start gap-1.5 rounded-[18px] bg-card p-1.5 sm:gap-2.5 sm:rounded-[24px] sm:p-2">
                <div className="grid aspect-square place-items-center rounded-[14px] bg-tint p-2.5 text-center text-[14px] text-[#5A5A51] sm:aspect-[3/4] sm:rounded-[18px]">Real photo here</div>
                <div className="grid gap-[3px] px-1 pb-1.5 sm:px-2 sm:pb-2.5"><b className="text-[14.5px] font-medium tracking-[-0.01em] sm:text-[18px]">Partner name</b><span className="text-[14px] font-medium text-forest">{r}</span><p className="mt-0.5 hidden text-[14px] leading-[1.4] text-mute sm:block">{d}</p></div>
              </article>
            ))}
          </div>
        </div>
      </Sec>

      {/* mockup homeFleet */}
      <Sec>
        <H2 center>Meet your driver-guides and cars</H2>
        <p className="mx-auto mt-2 max-w-[62ch] text-center text-lead text-mute">Real people, comfortable cars. Sample cards until real photos arrive.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3 sm:gap-3">{guides.map((g) => <GuideCard key={g.id} g={g} small />)}</div>
        <div className="mt-3 hidden gap-3 sm:grid sm:grid-cols-3">{cars.filter((c) => !c.onRequest).slice(0, 3).map((c) => <CarCard key={c.id} c={c} small />)}</div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-[color-mix(in_srgb,var(--color-lime)_35%,var(--color-card))] px-[18px] py-4">
          <div className="grid gap-0.5"><b className="font-semibold">Your own route?</b><span>Hire a car and driver-guide by the day.</span></div>
          <div className="flex flex-wrap gap-3"><ButtonLink href="/car-hire" chevron>Hire by the day</ButtonLink><ButtonLink href="/crew" variant="outline">Meet our crew</ButtonLink></div>
        </div>
      </Sec>

      {/* 8 Before you fly */}
      <Sec id="basics" white>
        {/* mockup .basics2: intro left, four questions right; the first one starts open */}
        <div className="grid items-start gap-[22px] min-[900px]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] min-[900px]:gap-12">
          <div>
            <H2>Before you fly</H2>
            <p className="mt-3 text-lead text-mute">The four things guests ask us most. Short answers here, full guides written by us.</p>
            <p className="mt-[18px] flex flex-wrap items-center gap-x-1 text-[15px] text-mute">Something else? <AskLink>Ask us on WhatsApp</AskLink></p>
          </div>
          <div className="grid">
            {[["Do I need a visa?", "Most visitors apply online for an ETA before they fly. Check the official government site for your country."], ["How do we get around?", "Distances look short, but roads are slow. Your driver-guide plans days with real drive times, so you are never rushed."], ["When is the best time to go?", "Two monsoons hit different coasts. The south and west are best from December to April, the east coast from May to September."], ["What about money?", "The currency is the Sri Lankan rupee. Cards work in most hotels. Carry some cash for small shops and tips."]].map(([q, a], i) => (
              <details key={q} open={i === 0} className="group border-b border-line first:border-t">
                <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-[17px] font-medium leading-tight tracking-[-0.015em] min-[900px]:text-[19px] [&::-webkit-details-marker]:hidden">{q}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-page group-open:bg-lime"><Icon name="plus" size={14} className="group-open:hidden" /><Icon name="minus" size={14} className="hidden group-open:block" /></span></summary>
                <p className="max-w-[58ch] text-mute">{a}</p>
                <Link href="/before-you-go" className="mb-2 mt-1 inline-flex min-h-[44px] items-center gap-1 text-[15px] font-medium">Read the full guide <Icon name="chev" size={15} /></Link>
              </details>
            ))}
          </div>
        </div>
      </Sec>

      {/* Lower sections */}
      <Sec id="dream" white><H2 center>How do you want to feel?</H2><p className="mx-auto mt-2 max-w-[62ch] text-center text-mute">Save the ones that call you.</p><DreamBoard dream={homeData.dream} /></Sec>

      <Raptor ways={[
        ...(falls ? [{ kind: "One day", title: falls.name, meta: `${falls.timeText} · hotel pickup`, price: <>{formatMoney(falls.fromPriceUsd)} <small className="text-[14px] font-normal tracking-normal text-[#A9A99C]">for 1–2</small></>, cta: "Book", href: "/things-to-do/falls" }] : []),
        { kind: "Your whole trip", title: "Make any round trip a 4×4 trip", meta: "Every day, added to your trip price", price: <><small className="text-[14px] font-normal tracking-normal text-[#A9A99C]">from</small> {formatMoney(get(settings, "car.upgrade_4x4"))}</>, cta: "See it on a trip", href: `/trips/${lead?.slug ?? "the-classic"}` },
      ]} />

      <Sec id="dollar"><H2>Where every dollar goes</H2><Lead>First Love, 7 nights. Change the group or the hotels and watch every line move. No hidden lines.</Lead><div className="mt-6"><DollarCalc settings={settings} /></div></Sec>

      <Sec id="real" white>
        <H2>Real trips</H2><Lead>Photos and clips from our guests and our crew.</Lead><div className="mt-6"><RealTrips /></div>
        <h3 className="mt-12 text-[26px] font-medium">Guest reviews</h3>
        <p className="mt-1 rounded-[20px] bg-page p-5">Only real reviews go here, each with its source (Google or TripAdvisor) and a link. We have none to show yet.</p>
      </Sec>
    </main>
  );
}
