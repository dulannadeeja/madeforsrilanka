import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getYourTrip } from "@/lib/data/your-trip";
import { quote } from "@/lib/booking/quote";
import { getRender } from "@/i18n/say-server";
import { driveTime } from "@/lib/trips/days";
import { SLOTS } from "@/lib/trips/day-order";
import { PhotoGallery } from "@/components/ui/PhotoGallery";
import { FoldingDay } from "@/components/ui/FoldingDay";
import { ButtonLink } from "@/components/ui/Button";
import { Money } from "@/components/ui/Money";
import { SendPlan } from "@/components/booking/SendPlan";
import { BarOn } from "@/components/ui/BarOn";
import { rooms } from "@/lib/pricing/trip";

export const dynamic = "force-dynamic"; // a saved plan: always read fresh, never cached for others

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("YourTrip");
  return { title: t("metaTitle"), robots: { index: false } };
}

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const LEVELS = ["Simple", "Boutique", "Luxury"] as const;

/** "Your trip" (switchover S4b; DESIGN.md "Your trip"): a trip Kotiya 2.0 made, like a ready trip page. */
export default async function YourTripPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const o = Number(one(sp.o) || "0"), Y = await getYourTrip(id, o);
  const [t, tk, tl, tdr, td, r] = await Promise.all([getTranslations("YourTrip"), getTranslations("Kotiya2"), getTranslations("Levels"), getTranslations("Drive"), getTranslations("Trip.Days"), getRender()]);
  if (!Y) return (
    <div className="mx-auto max-w-[640px] px-4 py-16 text-center">
      <h1 className="text-[40px] font-medium tracking-tight">{t("notFoundTitle")}</h1>
      <p className="mt-2 text-lead text-mute">{t("notFound")}</p>
      <div className="mt-6 flex justify-center"><ButtonLink href="/plan" large>{t("planAgain")}</ButtonLink></div>
    </div>);
  // the guest's choices stay in the address, so the page, Book and "Send me this plan" price the same plan
  const choice = { level: one(sp.level), rooms: one(sp.rooms), own: one(sp.own) };
  const link = (c: Partial<typeof choice> & { o?: number }) => {
    const u = new URLSearchParams({ o: String(c.o ?? o) }), m = { ...choice, ...c };
    if (m.level) u.set("level", m.level);
    if (m.rooms) u.set("rooms", m.rooms);
    if (m.own === "1") u.set("own", "1");
    return `/your-trip/${id}?${u}`;
  };
  const Q = await quote(new URLSearchParams({ plan: id, ...Object.fromEntries(new URL(link({}), "http://x").searchParams) }).toString());
  const { it } = Y, people = Y.saved.answers.ages.length;
  // which stay each day starts (Day 1 starts the first stay; the last day flies home)
  const stayOf: (typeof it.stays[number] | null)[] = [];
  for (const s of it.stays) { stayOf.push(s); for (let i = 1; i < s.nights; i++) stayOf.push(null); }
  const notes = Y.notes;
  const own = choice.own === "1", level = LEVELS.find((l) => l === choice.level) ?? "Simple";
  // rooms as the price counts them: from half the adults (rounded up) to one each; the lit one is the priced one
  const ages = Y.saved.answers.ages, adults = ages.filter((a) => a >= 18).length;
  const roomPlan = { adults, childAges: ages.filter((a) => a < 18), rooms: Number(choice.rooms) || 0 };
  const priced = rooms(roomPlan as never), fewest = Math.ceil(adults / 2);
  const pill = (on: boolean) => `inline-flex min-h-[44px] items-center rounded-full px-4 font-medium ${on ? "bg-ink text-white" : "shadow-[inset_0_0_0_1.5px_var(--color-ink)]"}`;
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] gap-8 px-4 pb-28 pt-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="min-w-0">
        <h1 className="text-[clamp(32px,4.4vw,52px)] font-medium leading-[1.05] tracking-tight">{it.name}</h1>
        {it.plainLine && <p className="mt-2 text-lead">{it.plainLine}</p>}
        <p className="mt-2 text-small text-mute">{t("madeBy")} · <Link href="/plan" className="tap underline">{t("change")}</Link></p>
        <p className="mt-1 text-small text-mute">{t("facts", { nights: it.totalNights, stops: new Set(it.stays.map((s) => s.stop)).size })}</p>
        {Y.options.length > 1 && <nav aria-label={t("options")} className="mt-3 flex flex-wrap gap-2">
          {Y.options.map((role, i) => <Link key={i} href={link({ o: i })} aria-current={i === o ? "page" : undefined} className={pill(i === o)}>{t("role", { role })}</Link>)}
        </nav>}
        {Y.photos.length > 0 && <div className="mt-4"><PhotoGallery photos={Y.photos} /></div>}
        <section className="mt-6">
          <h2 className="text-[30px] font-medium tracking-tight">{t("days")}</h2>
          {notes.length > 0 && <div className="mt-3 rounded-[16px] bg-tint p-4" role="note">
            <b className="font-semibold">{t("notes")}</b>
            <ul className="mt-1 grid gap-1">{notes.map((x, i) => <li key={i}>{tk(`reason.${x.key}` as "reason.tiles", Object.fromEntries(Object.entries(x.params).map(([k, v]) => [k, v ?? t("oneThing")])) as never)}</li>)}</ul>
          </div>}
          <div className="mt-2">
            {it.days.map((d, i) => {
              const s = stayOf[i], last = i === it.days.length - 1;
              const move = d.from && d.driveMin ? (d.trainMin ? t("train", { time: driveTime(d.driveMin + d.trainMin, tdr) }) : t("drive", { time: driveTime(d.driveMin, tdr) })) : "";
              return <FoldingDay key={d.n} number={d.n} label={t("day", { n: d.n }) + " · " + Y.placeName(d.stop)} subtitle={move || undefined} open={i === 0}>
                {d.items.filter((x) => x.kind !== "free").map((x, j) => <p key={j} className="grid gap-0.5">
                  {SLOTS.includes(x.slot as never) && <small className="text-small font-semibold uppercase text-mute">{td("slot", { slot: x.slot })}</small>}
                  <span>{Y.thingName(x.thing)}</span>
                  <small className="text-small text-mute">{t(Y.words.get(x.thing) ?? "free")}{x.kind === "extra" ? " · " + t("extra") : ""}</small>
                </p>)}
                {/* free time, or a day with nothing planned (not the drive to the airport or the flight home) */}
                {!d.items.some((x) => x.kind !== "free") && !last && d.stop !== "airport" && <p className="text-mute">{td("freeTime", { place: Y.placeName(d.stop) })}</p>}
                {(s || last) && <p className="text-small text-mute">{t("night", { n: last ? 0 : s!.nights, place: Y.placeName(s?.stop ?? d.stop) })}</p>}
              </FoldingDay>;
            })}
          </div>
        </section>
      </div>
      {Q && <aside id="price" aria-label={t("price_title")} className="scroll-mt-24 rounded-[28px] bg-card p-5 lg:sticky lg:top-24">
        <h2 className="text-[24px] font-medium">{t("stay")}</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {LEVELS.map((l) => <Link key={l} href={link({ level: l, own: "" })} aria-current={!own && l === level ? "true" : undefined} className={pill(!own && l === level)}>{tl(l)}</Link>)}
          <Link href={link({ own: "1" })} aria-current={own ? "true" : undefined} className={pill(own)}>{t("own")}</Link>
        </div>
        {!own && people > fewest && <div className="mt-3"><p className="text-small text-mute">{t("rooms")}</p><div className="mt-1 flex flex-wrap gap-2">
          {Array.from({ length: people - fewest + 1 }, (_, k) => k + fewest).map((n) => <Link key={n} href={link({ rooms: String(n) })} aria-current={priced === n ? "true" : undefined} className={pill(priced === n) + " min-w-[44px] justify-center"}>{n}</Link>)}
        </div></div>}
        <p className="mt-4 text-small text-mute">{t("group", { group: Q.summary.slice(0, 1).map(r).join("") })}</p>
        <dl className="mt-2">
          {Q.lines.map((l, i) => <div key={i} className="flex items-start justify-between gap-3 border-b border-line py-2.5"><dt><span className="block">{r(l.label)}</span><small className="text-small text-mute">{r(l.sub)}</small></dt><dd className="shrink-0 tabular-nums"><Money usd={l.amount} /></dd></div>)}
          <div className="flex justify-between gap-3 py-2.5 text-[20px] font-semibold"><dt>{t("total")}</dt><dd className="tabular-nums"><Money usd={Q.total} /></dd></div>
        </dl>
        <div className="mt-3 grid gap-2">
          <ButtonLink href={`/book?${Q.query}`} variant="lime" large full>{t("book")}</ButtonLink>
          <SendPlan path={Q.backHref} q={Q.query} title={r(Q.title)} />
        </div>
      </aside>}
      {/* phones: the price stays in sight, as on a ready trip; "See the price" jumps to the panel with the choices */}
      {Q && <BarOn />}
      {Q && <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-line bg-card px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2.5 lg:hidden print:hidden">
        <div className="min-w-0"><div className="text-[22px] font-medium tabular-nums"><Money usd={Q.total} /></div>
          <small className="block truncate text-small text-mute">{Q.summary.slice(0, 2).map(r).join(" · ")}</small></div>
        <a href="#price" className="inline-flex min-h-[54px] shrink-0 items-center rounded-full bg-lime px-6 text-[17px] font-medium">{t("seePrice")}</a>
      </div>}
    </div>
  );
}
