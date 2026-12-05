import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCatalog } from "@/lib/data/catalog";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TripCard } from "@/components/trips/TripCard";
import { CompareBar } from "@/components/trips/Compare";
import { HeroVideo } from "@/components/home/HeroVideo";
import { PlanKind } from "@/components/home/PlanKind";
import { CompareDay } from "@/components/home/CompareDay";
import { DollarCalc } from "@/components/home/DollarCalc";
import { RealTrips, FromTheRoad } from "@/components/home/RealTrips";
import { Raptor } from "@/components/home/Raptor";
import homeData from "@/content/home-data.json";
import { getFleet } from "@/lib/data/fleet";
import { getThings } from "@/lib/data/things";
import { get } from "@/lib/pricing";
import { GuideCard, CarCard } from "@/components/crew/FleetCards";
import { AskButton, AskLink } from "@/components/site/AskButton";
import { Money } from "@/components/ui/Money";
import { getTranslations } from "next-intl/server";
import { canonical } from "@/lib/seo/site-map";

export const revalidate = 300;
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Site"))("title"), alternates: canonical("/") };
}

const Sec = ({ id, white, children }: { id?: string; white?: boolean; children: React.ReactNode }) => (
  <section id={id} className={white ? "bg-card py-14 md:py-20" : "py-14 md:py-20"}><div className="mx-auto max-w-[1280px] px-4">{children}</div></section>
);
const H2 = ({ children, center }: { children: React.ReactNode; center?: boolean }) => <h2 className={`text-[clamp(30px,4.2vw,48px)] font-medium leading-[1.05] tracking-[-0.03em] ${center ? "text-center" : ""}`}>{children}</h2>;
/** The big "Plan my trip with Kotiya" button (mockup .kmain), in the hero and under How it works. */
const KotiyaButton = ({ title, sub }: { title: string; sub: string }) => (
  <Link href="/plan" className="inline-flex min-h-16 max-w-full items-center gap-3 rounded-full bg-lime py-2.5 pl-2.5 pr-5 text-left">
    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white"><Image src="/img/kotiya-head.svg" alt="" width={38} height={38} /></span>
    <span className="grid"><b className="text-lg font-semibold">{title}</b><small className="text-small">{sub}</small></span><Icon name="chev" />
  </Link>);

/** Home (website/fresh-short.html; order and sizes from easy-plan, Dulan 2026-12-01). Key sections first. */
export default async function Home() {
  const t = await getTranslations("Home"), tAll = await getTranslations();
  const { trips, groups, settings, costs } = await getCatalog();
  const { guides, cars } = await getFleet();
  const falls = (await getThings()).things.find((x) => x.id === "falls");
  const by = Object.fromEntries(trips.map((t) => [t.slug, t]));
  const loved = (groups.find((g) => g.isMostLoved)?.tripSlugs ?? []).map((s) => by[s]).filter(Boolean);
  const lead = by["the-classic"];
  const kotiya = <KotiyaButton title={t("kotiya.title")} sub={t("kotiya.sub")} />;
  const pickSlugs = [...new Set(homeData.who.flatMap((w) => [w.trip, ...Object.values(w.byFeel as Partial<Record<string, string>>).filter((s): s is string => !!s)]))];
  const picks = Object.fromEntries(pickSlugs.map((s) => [s, by[s] && { name: by[s].name, nights: by[s].nights, totalFor2: by[s].totalFor2.Simple }]).filter(([, v]) => v));

  return (
    <main>
      {/* 1 Hero */}
      <section className="mx-auto max-w-[1280px] px-4 pt-2 text-center">
        <h1 className="mx-auto max-w-[15ch] text-[clamp(42px,5.6vw,80px)] font-medium leading-[.95] tracking-[-0.04em]">{t("hero.title")}</h1>
        <p className="mx-auto mt-4 max-w-[52ch] text-lead text-mute">{t.rich("hero.lead", { nw: (c) => <span className="whitespace-nowrap">{c}</span> })}</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1.5">{(["pace", "price", "road"] as const).map((c) => <li key={c} className="flex items-start gap-1.5 text-left"><Icon name="tick" className="mt-[0.2em] shrink-0" />{t(`hero.ticks.${c}`)}</li>)}</ul>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {kotiya}
          <ButtonLink href="#trips" variant="outline" large>{t("hero.seeTrips")} <Icon name="down" size={16} /></ButtonLink>
        </div>
        <p className="mt-3"><Link href="/things-to-do" className="inline-flex min-h-[44px] items-center font-medium underline underline-offset-4">{t("hero.inSriLanka")}</Link></p>
        <div className="relative"><HeroVideo />
          {lead && <div className="absolute bottom-4 right-4 hidden rounded-[20px] bg-lime p-4 text-left md:block"><div className="text-small font-semibold">{t("hero.leadTrip", { name: lead.name, nights: lead.nights })}</div><div className="text-[28px] font-medium tabular-nums"><Money usd={lead.totalFor2.Simple} /></div><small className="text-small">{t("hero.leadIncludes")}</small></div>}
        </div>
      </section>

      {/* 2 Most loved trips (mockup favRow: a swipe row on phones, a grid from 600 px) */}
      <Sec id="trips" white>
        <H2 center>{t("ready.title")}</H2>
        <ul className="mt-4 flex flex-col items-center gap-2.5 text-[15px] sm:mt-5 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-6">
          {(["included", "sameGuide", "deposit"] as const).map((k) => (
            <li key={k} className="inline-flex items-center gap-2"><span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-lime"><Icon name="tick" size={13} className="[stroke-width:3]" /></span>{t(`ready.perks.${k}`)}</li>))}
        </ul>
        <h3 className="mt-10 text-[19px] font-medium leading-tight tracking-[-0.015em] sm:mt-14 sm:text-[22px]">{t("ready.loved")}</h3>
        <p className="mt-1.5 text-[14.5px] text-mute">{t("ready.lovedSub")}</p>
        <div className="-mx-4 mt-5 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1.5 pt-0.5 [scrollbar-width:none] sm:mx-0 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:p-0 lg:grid-cols-3 xl:grid-cols-5">
          {loved.map((t) => <div key={t.slug} className="flex shrink-0 basis-[84%] snap-start sm:basis-auto [&>article]:w-full"><TripCard trip={t} /></div>)}
        </div>
        <h3 className="mt-12 text-[20px] font-medium leading-tight sm:mt-14">{t("ready.findYours")}</h3>
        <div className="mt-5 text-center"><ButtonLink href="/trips" variant="ink" large chevron>{t("ready.seeAll")}</ButtonLink></div>
      </Sec>

      {/* 3 Plan your kind of trip (was Who's coming + How do you want to feel) */}
      <Sec id="vibes"><H2 center>{t("kind.title")}</H2><p className="mx-auto mt-2 max-w-[62ch] text-center text-mute">{t("kind.sub")}</p><PlanKind who={homeData.who} picks={picks} /></Sec>

      {/* 4 Why us */}
      <Sec id="why" white>
        <div className="text-center"><H2 center>{t.rich("why.title", { br: () => <br /> })}</H2><p className="mx-auto mt-3 max-w-[60ch] text-lead text-mute">{t("why.lead")}</p></div>
        <CompareDay />
        <h3 className="mb-[18px] mt-14 text-center text-[clamp(22px,2.4vw,28px)] font-medium leading-[1.15] tracking-[-0.025em]">{t("why.stopsTitle")}</h3>
        <p className="mx-auto -mt-2 mb-[18px] max-w-[52ch] text-center text-mute">{t("why.stopsSub")}</p>
        <div className="-mx-4 mt-3 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 pb-1.5 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-3 md:overflow-visible md:p-0">
          {([["lunch", "kandy-main"], ["falls", "hero_tea_estate"], ["river", "beach-sunset"]] as const).map(([k, img]) => (
            <figure key={k} className="m-0 grid shrink-0 basis-[68%] snap-start content-start gap-1.5 rounded-[20px] bg-page p-1.5 md:basis-auto md:gap-2.5 md:rounded-[26px] md:p-2"><div className="relative aspect-[16/10] overflow-hidden rounded-[15px] md:aspect-[4/3] md:rounded-[20px]"><Image src={`/img/${img}.jpg`} alt="" fill sizes="(min-width: 768px) 33vw, 70vw" className="object-cover" /><span className="absolute left-2 top-2 rounded-full bg-ink/65 px-2 py-1 text-[14px] text-white md:left-2.5 md:top-2.5">{t("why.placeholder")}</span></div><figcaption className="grid gap-0.5 px-2 pb-2 pt-0.5 md:gap-1 md:px-2.5 md:pb-2.5"><b className="text-[16px] font-medium leading-tight tracking-[-0.02em] md:text-[19px]">{t(`why.stops.${k}.title`)}</b><span className="line-clamp-3 text-[14px] leading-[1.4] text-mute md:text-[15px]">{t(`why.stops.${k}.text`)}</span></figcaption></figure>
          ))}
        </div>
        <p className="mt-4 text-center text-small text-mute">{t("why.examples")}</p>
      </Sec>

      {/* 5 How it works */}
      <Sec id="how" white>
        <H2 center>{t("how.title")}</H2>
        {/* Phones: a slim numbered timeline; from 600 px: boxes (mockup #how, Dulan 2026-11-28) */}
        <ol className="relative mt-3.5 grid sm:mt-[50px] sm:grid-cols-2 sm:gap-3.5 lg:grid-cols-4">
          <span aria-hidden className="absolute bottom-[30px] left-[15px] top-[18px] w-0.5 rounded-sm bg-sand sm:hidden" />
          {(["tell", "see", "book", "met"] as const).map((k, i) => (
            <li key={k} className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-x-3.5 gap-y-px py-[7px] sm:grid-cols-1 sm:content-start sm:gap-2 sm:rounded-[26px] sm:bg-page sm:p-[26px]">
              <span className="row-span-2 grid size-8 place-items-center rounded-full bg-lime text-[14px] font-semibold shadow-[0_0_0_4px_var(--color-card)] sm:row-span-1 sm:mb-3.5 sm:size-11 sm:text-base sm:shadow-none">{i + 1}</span>
              <h3 className="pt-[5px] text-[16.5px] font-medium leading-tight sm:pt-0 sm:text-[22px]">{t(`how.steps.${k}.title`)}</h3>
              <p className="text-[14px] leading-[1.45] text-mute sm:text-[15.5px]">{t(`how.steps.${k}.text`)}</p>
            </li>
          ))}
        </ol>
        <div className="mt-3.5 flex justify-center sm:mt-8">{kotiya}</div>
      </Sec>

      {/* 6 Crew + 7 driver-guides and cars */}
      <Sec id="crew">
        {/* mockup #crew: intro + WhatsApp card on the left, three crew tiles on the right (stacked on phones) */}
        <div className="grid items-center gap-5 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] md:gap-12">
          <div>
            <h2 className="max-w-[14ch] text-[28px] font-medium leading-[1.05] tracking-[-0.03em] sm:text-[clamp(30px,4.2vw,48px)]">{t("crew.title")}</h2>
            <p className="mt-2 text-[15px] leading-normal text-mute sm:mt-3.5 sm:text-lead">{t("crew.lead")}</p>
            <div className="mt-[22px] flex max-w-[520px] items-end gap-3">
              <span className="relative grid size-[72px] shrink-0 place-items-center rounded-[22px] bg-lime">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/img/kotiya-phones.svg" alt="" className="size-[62px]" />
                <span aria-hidden className="absolute -right-3 -top-3 flex items-center gap-[3px] rounded-[12px_12px_12px_3px] bg-ink px-2 py-[7px]">{[0, 1, 2].map((i) => <i key={i} className="size-[5px] rounded-full bg-lime" />)}</span>
              </span>
              <div className="grid flex-1 gap-2.5 rounded-[22px_22px_22px_6px] bg-card px-4 py-3.5">
                <p className="text-[15.5px] leading-normal">{t.rich("crew.talk", { b: (x) => <b className="block font-semibold">{x}</b> })}</p>
                <AskButton variant="ink" large={false} className="justify-self-start">{t("crew.whatsapp")}</AskButton>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {(["route", "road", "planner"] as const).map((k) => (
              <article key={k} className="grid content-start gap-1.5 rounded-[18px] bg-card p-1.5 sm:gap-2.5 sm:rounded-[24px] sm:p-2">
                <div className="grid aspect-square place-items-center rounded-[14px] bg-tint p-2.5 text-center text-[14px] text-[#5A5A51] sm:aspect-[3/4] sm:rounded-[18px]">{t("crew.photo")}</div>
                <div className="grid gap-[3px] px-1 pb-1.5 sm:px-2 sm:pb-2.5"><b className="text-[14.5px] font-medium tracking-[-0.01em] sm:text-[18px]">{t("crew.name")}</b><span className="text-[14px] font-medium text-forest">{t(`crew.roles.${k}.role`)}</span><p className="mt-0.5 hidden text-[14px] leading-[1.4] text-mute sm:block">{t(`crew.roles.${k}.text`)}</p></div>
              </article>
            ))}
          </div>
        </div>
      </Sec>

      {/* mockup homeFleet */}
      <Sec>
        <H2 center>{t("fleet.title")}</H2>
        <p className="mx-auto mt-2 max-w-[62ch] text-center text-lead text-mute">{t("fleet.lead")}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3 sm:gap-3">{guides.map((g) => <GuideCard key={g.id} g={g} small />)}</div>
        <div className="mt-3 hidden gap-3 sm:grid sm:grid-cols-3">{cars.filter((c) => !c.onRequest).slice(0, 3).map((c) => <CarCard key={c.id} c={c} small />)}</div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-[color-mix(in_srgb,var(--color-lime)_35%,var(--color-card))] px-[18px] py-4">
          <div className="grid gap-0.5"><b className="font-semibold">{t("fleet.own")}</b><span>{t("fleet.ownSub")}</span></div>
          <div className="flex flex-wrap gap-3"><ButtonLink href="/car-hire" chevron>{t("fleet.hire")}</ButtonLink><ButtonLink href="/crew" variant="outline">{t("fleet.crew")}</ButtonLink></div>
        </div>
      </Sec>

      {/* 8 Before you fly */}
      <Sec id="basics" white>
        {/* mockup .basics2: intro left, four questions right; the first one starts open */}
        <div className="grid items-start gap-[22px] min-[900px]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] min-[900px]:gap-12">
          <div>
            <H2>{t("basics.title")}</H2>
            <p className="mt-3 text-lead text-mute">{t("basics.lead")}</p>
            <p className="mt-[18px] flex flex-wrap items-center gap-x-1 text-[15px] text-mute">{t("basics.else")} <AskLink>{t("basics.ask")}</AskLink></p>
          </div>
          <div className="grid">
            {(["visa", "around", "when", "money"] as const).map((k, i) => (
              <details key={k} open={i === 0} className="group border-b border-line first:border-t">
                <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-[17px] font-medium leading-tight tracking-[-0.015em] min-[900px]:text-[19px] [&::-webkit-details-marker]:hidden">{t(`basics.qs.${k}.q`)}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-page group-open:bg-lime"><Icon name="plus" size={14} className="group-open:hidden" /><Icon name="minus" size={14} className="hidden group-open:block" /></span></summary>
                <p className="max-w-[58ch] text-mute">{t(`basics.qs.${k}.a`)}</p>
                <Link href="/before-you-go" className="mb-2 mt-1 inline-flex min-h-[44px] items-center gap-1 text-[15px] font-medium">{t("basics.guide")} <Icon name="chev" size={15} /></Link>
              </details>
            ))}
          </div>
        </div>
      </Sec>

      {/* Lower sections */}

      <Raptor ways={[
        ...(falls ? [{ kind: t("raptor.oneDay"), title: falls.name, meta: t("raptor.pickup", { time: falls.timeText ?? "" }), price: <><Money usd={falls.fromPriceUsd} /> <small className="text-[14px] font-normal tracking-normal text-[#A9A99C]">{t("raptor.forTwo")}</small></>, cta: t("raptor.book"), href: "/things-to-do/falls" }] : []),
        { kind: t("raptor.wholeTrip"), title: t("raptor.fourByFour"), meta: t("raptor.everyDay"), price: <><small className="text-[14px] font-normal tracking-normal text-[#A9A99C]">{t("raptor.from")}</small> <Money usd={get(settings, "car.upgrade_4x4")} /></>, cta: t("raptor.seeOnTrip"), href: `/trips/${lead?.slug ?? "the-classic"}` },
      ]} />

      <Sec id="dollar"><DollarCalc settings={settings} trip={lead?.name ?? tAll("Header.tripNames.the-classic")} tripHref={`/trips/${lead?.slug ?? "the-classic"}`} {...(lead && costs[lead.slug] ? { cost: costs[lead.slug], nights: lead.nights } : {})} /></Sec>

      <Sec id="real">
        <h2 className="text-[30px] font-medium leading-[1.05] tracking-[-0.03em] sm:text-[clamp(30px,4.2vw,48px)]">{t("real.title")}</h2>
        <p className="mt-2 text-[15px] text-mute sm:text-lead">{t("real.sub")}</p>
        <RealTrips />
        <FromTheRoad />
      </Sec>
      <CompareBar />
    </main>
  );
}
