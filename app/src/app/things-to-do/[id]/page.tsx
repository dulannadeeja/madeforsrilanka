import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getThings, tripsWith } from "@/lib/data/things";
import { formatMoney } from "@/lib/pricing";
import { DayTripBox } from "@/components/things/DayTripBox";
import { AskButton } from "@/components/site/AskButton";
import { Icon } from "@/components/ui/Icon";
import { Money } from "@/components/ui/Money";
import { canonical } from "@/lib/seo/site-map";

export const revalidate = 86400;
export async function generateStaticParams() { return (await getThings()).things.map((x) => ({ id: x.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params, d = await getThings(), x = d.things.find((y) => y.id === id);
  if (!x) return {};
  const t = await getTranslations("Thing"), v = { name: x.name, place: x.placeLabel, price: formatMoney(x.fromPriceUsd) };
  return { alternates: canonical(`/things-to-do/${x.id}`), title: t("metaTitle", { ...v, kind: x.isDayTrip ? t("kindDay") : t("kindThing") }),
    description: x.timeText ? t("metaDescription", { ...v, time: x.timeText }) : t("metaDescriptionNoTime", v) };
}

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="mt-10 text-[26px] font-medium tracking-tight">{children}</h2>;

/** One thing to do (mockup activity(), step 5 part 3). */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const d = await getThings(), id = (await params).id, x = d.things.find((y) => y.id === id);
  if (!x) notFound();
  const t = await getTranslations("Thing");
  const D = d.details[id] ?? {}, area = d.areas.find((a) => x.region && a.regions.includes(x.region)), on = tripsWith(d, [id]);
  const shots = D.sh ?? [], photos = D.ph ?? [];
  const facts: [string, string][] = [[t("facts.time"), x.options[0]?.detail ?? x.timeText ?? ""], [t("facts.pickup"), D.pk ?? t("askUs")], [t("facts.effort"), x.effort ?? ""], [t("facts.age"), D.age ?? t("allAges")], [t("facts.best"), x.bestMonths ?? ""]];
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-4">
      <Link href="/things-to-do" className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> {t("back")}</Link>
      <div className="mt-2 grid h-[200px] grid-cols-[2fr_1fr] grid-rows-2 gap-2 sm:h-auto md:grid-cols-[2fr_1fr_1fr]">
        {photos.length > 0 ? photos.slice(0, 4).map((p, i) => (
          <div key={p.src} className={`relative overflow-hidden ${i === 0 ? "row-span-2 rounded-[20px] sm:aspect-[4/3] md:aspect-auto md:min-h-[360px]" : `rounded-[14px] sm:rounded-[20px] ${i < 3 ? "" : "hidden md:block"} ${i === 1 ? "md:row-span-2" : ""}`}`}>
            <Image src={`/img/${p.src}.jpg`} alt={p.cap} fill {...(i === 0 ? { priority: true } : {})} sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 33vw"} className="object-cover" />
          </div>)) : <>
        <div className="relative row-span-2 overflow-hidden rounded-[20px] sm:aspect-[4/3] md:aspect-auto md:min-h-[360px]">
          {x.image && <Image src={`/img/${x.image}.jpg`} alt={x.name} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />}
          <span className="absolute bottom-3 left-3 rounded-full bg-ink/65 px-2.5 py-0.5 text-small text-white">{t("placeholder")}</span>
        </div>
        {shots.slice(0, 4).map((s, i) => <div key={s} className={`place-items-center overflow-hidden rounded-[14px] bg-tint p-2 text-center text-[14px] leading-tight text-mute sm:rounded-[20px] sm:p-3 ${i < 2 ? "grid" : "hidden md:grid"}`}>{t("realPhoto", { what: s })}</div>)}</>}
      </div>
      {photos.length > 0 && <p className="mt-2 text-small text-mute">{t("photosBy")}{" "}{photos.slice(0, 4).map((p, i) => <span key={p.src}>{i > 0 && "; "}<a href={p.url} rel="noopener" className="underline">{p.by}</a> · {p.lic}</span>)}{" "}· Wikimedia Commons{/* i18n-ignore */}</p>}
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <div>
          <p className="flex flex-wrap gap-2 text-small">{[x.isDayTrip ? t("tags.day") : t("tags.onTrip"), x.effort, x.kids && t("tags.kids"), x.older && t("tags.older")].filter(Boolean).map((g) => <span key={String(g)} className={`rounded-full px-3 py-1 ${g === x.effort && g === "Hard" ? "bg-ink text-white" : "bg-tint"}`}>{g}</span>)}</p>
          <h1 className="mt-3 text-[clamp(32px,4.4vw,52px)] font-medium leading-[1.02] tracking-[-0.03em]">{x.name}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-1 text-mute"><Icon name="pin" size={16} />
            {x.placePage ? <Link href={`/places/${x.placePage}`} className="tap underline">{x.placeLabel}</Link> : x.placeLabel}
            {area && <> · <Link href={`/things-to-do/area/${area.slug}`} className="tap underline">{area.name}</Link></>}</p>
          {D.hl && <ul className="mt-4 grid gap-1.5">{D.hl.map((h) => <li key={h} className="flex gap-2"><Icon name="tick" className="mt-0.5 shrink-0" />{h}</li>)}</ul>}
          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">{facts.map(([k, v]) => <div key={k} className="rounded-[16px] bg-card p-3"><dt className="text-small text-mute">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
          {D.tip && <div className="mt-5 flex gap-3 rounded-[20px] bg-lime p-4"><Image src="/img/kotiya-head.svg" alt="" width={40} height={40} /><p><b className="block">{t("tip")}</b>{D.tip}</p></div>}
          <H2>{t("included")}</H2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <ul className="grid content-start gap-1.5">{(D.inc ?? []).map((i) => <li key={i} className="flex gap-2"><Icon name="tick" className="mt-0.5 shrink-0" />{i}</li>)}</ul>
            <ul className="grid content-start gap-1.5 text-mute">{(D.exc ?? []).map((i) => <li key={i} className="flex gap-2"><Icon name="close" className="mt-0.5 shrink-0" />{i}</li>)}</ul>
          </div>
          <H2>{t("dayGoes")}</H2>{D.st ? <ol className="mt-3 grid gap-2">{D.st.map(([t, s]) => <li key={t + s} className="grid grid-cols-[64px_1fr] gap-3 border-b border-line pb-2"><b className="tabular-nums">{t}</b><span>{s}</span></li>)}</ol> : <p className="mt-3">{t("timesWithGuide")}</p>}
          <H2>{t("good")}</H2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-3">{[[t("bring"), D.br ?? t("water")], [t("access"), D.ac ?? t("askUs")], [t("cancel"), t("free24")]].map(([k, v]) => <div key={k} className="rounded-[16px] bg-card p-4"><dt className="font-semibold">{k}</dt><dd>{v}</dd></div>)}</dl>
          <H2>{t("meet")}</H2>
          <p className="mt-3 flex items-start gap-2 rounded-[16px] bg-card p-4"><Icon name="pin" className="mt-0.5 shrink-0" /><span><b className="block">{D.pk ?? x.placeLabel}</b><small className="text-small text-mute">{x.placeLabel}</small></span></p>
          <H2>{t("who")}</H2>
          <div className="mt-3 flex items-center gap-3 rounded-[16px] bg-card p-4"><span className="grid size-14 shrink-0 place-items-center rounded-full bg-tint text-small text-mute">{t("photo")}</span><span><b className="block">{t("guideName")}</b>{t("guideLine")}</span></div>
          <div className="mt-5"><AskButton>{t("ask")}</AskButton></div>
          {on.length > 0 && <><H2>{t("onTrips")}</H2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">{on.map(({ trip: r, how }) => <Link key={r.slug} href={`/trips/${r.slug}`} className="grid rounded-[16px] bg-card p-4"><b className="font-semibold">{r.name}</b><span className="text-small text-mute">{t.rich("tripLine", { nights: r.nights, how: how === "inc" ? t("ticketInc") : t("canAdd"), money: () => <Money usd={r.totalFor2.Simple} /> })}</span></Link>)}</div></>}
          <p className="mt-6 text-small text-mute">{t("foot")}</p>
        </div>
        <aside className="lg:sticky lg:top-24"><DayTripBox x={x} /></aside>
      </div>
    </div>
  );
}
