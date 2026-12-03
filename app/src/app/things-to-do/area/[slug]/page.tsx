import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getThings, tripsWith } from "@/lib/data/things";
import { ThingCard, ThingRow } from "@/components/things/ThingCard";
import { pinsOf } from "@/lib/things-pins";
import { PinMap } from "@/components/ui/PinMap";
import { Icon } from "@/components/ui/Icon";
import { Money } from "@/components/ui/Money";

export const revalidate = 300;
export async function generateStaticParams() { return (await getThings()).areas.map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params, a = (await getThings()).areas.find((z) => z.slug === slug);
  return a ? { title: `Things to do in ${a.name}, Sri Lanka · MadeForSriLanka`, description: `${a.line} Day trips and extras in ${a.name}, picked by locals.` } : {};
}

/** Things to do in one area (mockup area(), step 5 part 3). */
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, d = await getThings(), a = d.areas.find((z) => z.slug === slug);
  if (!a) notFound();
  const L = d.inArea(a), picks = [...L].sort((p, q) => Number(q.isDayTrip) - Number(p.isDayTrip) || q.fromPriceUsd - p.fromPriceUsd).slice(0, 3);
  const T = tripsWith(d, L.map((x) => x.id));
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-4">
      <Link href="/things-to-do" className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> All things to do</Link>
      <div className="relative mt-2 grid min-h-[300px] items-end overflow-hidden rounded-[28px] p-5 text-white md:p-8">
        {a.image && <Image src={`/img/${a.image}.jpg`} alt="" fill priority sizes="100vw" className="object-cover" />}
        <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-ink/60 px-2.5 py-0.5 text-small">Placeholder photo</span>
        <div className="relative">
          <p className="text-small font-semibold uppercase tracking-wide">Things to do in</p>
          <h1 className="text-[clamp(36px,5vw,64px)] font-medium leading-[1] tracking-[-0.03em]">{a.name}</h1>
          {a.line && <p className="mt-2 max-w-[52ch] text-lead">{a.line}</p>}
          <ul className="mt-3 flex flex-wrap gap-x-5 tabular-nums"><li><b>{L.length}</b> things to do</li>
            {L.some((x) => x.isDayTrip) && <li><b>{L.filter((x) => x.isDayTrip).length}</b> day trips with pickup</li>}
            {L.some((x) => x.kids) && <li><b>{L.filter((x) => x.kids).length}</b> good with kids</li>}</ul>
        </div>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-[1fr_1.6fr]">
        {a.tip && <div className="flex gap-3 self-start rounded-[20px] bg-lime p-4"><Image src="/img/kotiya-head.svg" alt="" width={40} height={40} /><p><b className="block">Kotiya&apos;s tip</b>{a.tip}</p></div>}
        <PinMap pins={pinsOf(L)} ariaLabel={`Map of things to do in ${a.name}`} className="h-[320px] overflow-hidden rounded-[24px] bg-[#EEF1E6]" />
      </div>
      <ThingRow title={<><span className="grid size-[30px] place-items-center rounded-full bg-lime sm:size-10"><Image src="/img/kotiya-head.svg" alt="" width={32} height={32} className="size-6 sm:size-8" /></span>Kotiya&apos;s picks here</>} list={picks} pick />
      <h2 className="mt-10 text-[20px] font-medium leading-tight tracking-[-0.02em] sm:text-[24px]">All {L.length} in {a.name}</h2>
      <div className="mt-3 grid grid-cols-2 gap-x-2.5 gap-y-[18px] sm:grid-cols-3 sm:gap-x-3.5 sm:gap-y-[22px] lg:grid-cols-4">{L.map((x) => <ThingCard key={x.id} x={x} />)}</div>
      {T.length > 0 && <><h2 className="mb-2.5 mt-[34px] text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">Stay here on these trips</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{T.map(({ trip: t }) => <Link key={t.slug} href={`/trips/${t.slug}`} className="grid rounded-[16px] bg-card p-4"><b className="font-semibold">{t.name}</b><span className="text-small text-mute">{t.nights} nights · from <Money usd={t.totalFor2.Simple} /> for 2</span></Link>)}</div></>}
      {d.areas.length > 1 && <><h2 className="mb-2.5 mt-[34px] text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">Other areas</h2>
        <div className="flex flex-wrap gap-2">{d.areas.filter((z) => z.slug !== a.slug).map((z) => <Link key={z.slug} href={`/things-to-do/area/${z.slug}`}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-card px-4 font-medium shadow-[inset_0_0_0_1px_var(--color-line)]">{z.name} <span className="text-mute tabular-nums">{d.inArea(z).length}</span></Link>)}</div></>}
      <p className="mt-6 text-small text-mute">Best months are a guide.</p>
    </div>
  );
}
