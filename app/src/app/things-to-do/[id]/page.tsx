import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getThings, tripsWith } from "@/lib/data/things";
import { formatMoney } from "@/lib/pricing";
import { DayTripBox } from "@/components/things/DayTripBox";
import { AskButton } from "@/components/site/AskButton";
import { Icon } from "@/components/ui/Icon";
import { Money } from "@/components/ui/Money";

export const revalidate = 300;
export async function generateStaticParams() { return (await getThings()).things.map((x) => ({ id: x.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params, d = await getThings(), x = d.things.find((y) => y.id === id);
  return x ? { title: `${x.name}, ${x.placeLabel} · Sri Lanka ${x.isDayTrip ? "day trip with hotel pickup" : "things to do"} · MadeForSriLanka`,
    description: `${x.name} (${x.placeLabel}). ${x.timeText ?? ""}. From ${formatMoney(x.fromPriceUsd)} for 1–2, private, with your own driver-guide.`.replace(" . ", " ") } : {};
}

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="mt-10 text-[26px] font-medium tracking-tight">{children}</h2>;

/** One thing to do (mockup activity(), step 5 part 3). */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const d = await getThings(), id = (await params).id, x = d.things.find((y) => y.id === id);
  if (!x) notFound();
  const D = d.details[id] ?? {}, area = d.areas.find((a) => x.region && a.regions.includes(x.region)), on = tripsWith(d, [id]);
  const shots = D.sh ?? [];
  const facts: [string, string][] = [["Time", x.options[0]?.detail ?? x.timeText ?? ""], ["Pickup", D.pk ?? "Ask us"], ["Effort", x.effort ?? ""], ["Age", D.age ?? "All ages"], ["Best months", x.bestMonths ?? ""]];
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-4">
      <Link href="/things-to-do" className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> Things to do</Link>
      <div className="mt-2 grid h-[200px] grid-cols-[2fr_1fr] grid-rows-2 gap-2 sm:h-auto md:grid-cols-[2fr_1fr_1fr]">
        <div className="relative row-span-2 overflow-hidden rounded-[20px] sm:aspect-[4/3] md:aspect-auto md:min-h-[360px]">
          {x.image && <Image src={`/img/${x.image}.jpg`} alt={x.name} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />}
          <span className="absolute bottom-3 left-3 rounded-full bg-ink/65 px-2.5 py-0.5 text-small text-white">Placeholder photo</span>
        </div>
        {shots.slice(0, 4).map((s, i) => <div key={s} className={`place-items-center overflow-hidden rounded-[14px] bg-tint p-2 text-center text-[14px] leading-tight text-mute sm:rounded-[20px] sm:p-3 ${i < 2 ? "grid" : "hidden md:grid"}`}>Real photo here: {s}</div>)}
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <div>
          <p className="flex flex-wrap gap-2 text-small">{[x.isDayTrip ? "Day trip" : "On your trip", x.effort, x.kids && "Kids OK", x.older && "Good for older travellers"].filter(Boolean).map((t) => <span key={String(t)} className={`rounded-full px-3 py-1 ${t === "Hard" ? "bg-ink text-white" : "bg-tint"}`}>{t}</span>)}</p>
          <h1 className="mt-3 text-[clamp(32px,4.4vw,52px)] font-medium leading-[1.02] tracking-[-0.03em]">{x.name}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-1 text-mute"><Icon name="pin" size={16} />
            {x.placePage ? <Link href={`/places/${x.placePage}`} className="tap underline">{x.placeLabel}</Link> : x.placeLabel}
            {area && <> · <Link href={`/things-to-do/area/${area.slug}`} className="tap underline">{area.name}</Link></>}</p>
          {D.hl && <ul className="mt-4 grid gap-1.5">{D.hl.map((h) => <li key={h} className="flex gap-2"><Icon name="tick" className="mt-0.5 shrink-0" />{h}</li>)}</ul>}
          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">{facts.map(([k, v]) => <div key={k} className="rounded-[16px] bg-card p-3"><dt className="text-small text-mute">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
          {D.tip && <div className="mt-5 flex gap-3 rounded-[20px] bg-lime p-4"><Image src="/img/kotiya-head.svg" alt="" width={40} height={40} /><p><b className="block">Kotiya&apos;s tip</b>{D.tip}</p></div>}
          <H2>What&apos;s included</H2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <ul className="grid content-start gap-1.5">{(D.inc ?? []).map((i) => <li key={i} className="flex gap-2"><Icon name="tick" className="mt-0.5 shrink-0" />{i}</li>)}</ul>
            <ul className="grid content-start gap-1.5 text-mute">{(D.exc ?? []).map((i) => <li key={i} className="flex gap-2"><Icon name="close" className="mt-0.5 shrink-0" />{i}</li>)}</ul>
          </div>
          {D.st && <><H2>How the day goes</H2><ol className="mt-3 grid gap-2">{D.st.map(([t, s]) => <li key={t + s} className="grid grid-cols-[64px_1fr] gap-3 border-b border-line pb-2"><b className="tabular-nums">{t}</b><span>{s}</span></li>)}</ol></>}
          <H2>Good to know</H2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-3">{[["Bring", D.br ?? "Water and a hat"], ["Access", D.ac ?? "Ask us"], ["Cancellation", "Free until 24 h before"]].map(([k, v]) => <div key={k} className="rounded-[16px] bg-card p-4"><dt className="font-semibold">{k}</dt><dd>{v}</dd></div>)}</dl>
          <H2>Where we meet</H2>
          <p className="mt-3 flex items-start gap-2 rounded-[16px] bg-card p-4"><Icon name="pin" className="mt-0.5 shrink-0" /><span><b className="block">{D.pk ?? x.placeLabel}</b><small className="text-small text-mute">{x.placeLabel}</small></span></p>
          <H2>Who takes you</H2>
          <div className="mt-3 flex items-center gap-3 rounded-[16px] bg-card p-4"><span className="grid size-14 shrink-0 place-items-center rounded-full bg-tint text-small text-mute">Photo</span><span><b className="block">Your driver-guide · name here</b>From our crew in Elpitiya. Knows this place well.</span></div>
          <div className="mt-5"><AskButton>Ask us about this on WhatsApp</AskButton></div>
          {on.length > 0 && <><H2>On these trips</H2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">{on.map(({ trip: t, how }) => <Link key={t.slug} href={`/trips/${t.slug}`} className="grid rounded-[16px] bg-card p-4"><b className="font-semibold">{t.name}</b><span className="text-small text-mute">{t.nights} nights · {how === "Included" ? "ticket included" : "you can add it"} · from <Money usd={t.totalFor2.Simple} /> for 2</span></Link>)}</div></>}
          <p className="mt-6 text-small text-mute">Times can change with the weather. Our crew confirms them.</p>
        </div>
        <aside className="lg:sticky lg:top-24"><DayTripBox x={x} /></aside>
      </div>
    </div>
  );
}
