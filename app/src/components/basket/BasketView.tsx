"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useRender } from "@/i18n/useRender";
import { useBasket } from "@/lib/basket/useBasket";
import { basketCount } from "@/lib/basket/types";
import { priceBasketAction } from "@/lib/basket/actions";
import type { PricedBasket } from "@/lib/basket/price";

import { useSavedList } from "@/lib/useSavedList";
import { SAVED_KEY } from "@/components/things/ThingCard";
import { ButtonLink } from "@/components/ui/Button";
import { Stepper } from "@/components/ui/Stepper";
import { Icon } from "@/components/ui/Icon";
import { SendPlan } from "@/components/booking/SendPlan";

const day = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="text-[24px] font-medium tracking-tight">{children}</h2>;
const link = "inline-flex min-h-[44px] items-center font-medium underline";

/** The basket page (mockup cartUI): one round trip, things added to its days, day trips and saved ideas, with a summary. */
export function BasketView({ names }: { names: Record<string, string> }) {
  const formatMoney = useMoney(), t = useTranslations("Basket.View"), r = useRender(formatMoney); // prices in the visitor's currency
  const B = useBasket(), b = B.basket, key = JSON.stringify(b), n = basketCount(b);
  const saved = useSavedList(SAVED_KEY).list.filter((id) => names[id] && !B.has(id));
  const [P, setP] = useState<{ key: string; p: PricedBasket } | null>(null);
  useEffect(() => { let live = true; priceBasketAction(JSON.parse(key)).then((p) => { if (live) setP({ key, p }); }); return () => { live = false; }; }, [key]);
  // Phone bar: lift "Talk to us" above it while the basket has something in it.
  useEffect(() => { if (!n) return; document.body.dataset.bar = ""; return () => { delete document.body.dataset.bar; }; }, [n]);
  const p = P?.key === key ? P.p : P?.p ?? null;

  if (!n) return (
    <div className="grid justify-items-center gap-4 rounded-[28px] bg-card px-5 py-10 text-center">
      <Image src="/img/kotiya-head.svg" alt="" width={72} height={72} />
      <h2 className="text-[28px] font-medium tracking-tight">{t("empty")}</h2>
      <p className="max-w-[420px] text-mute">{t("emptyLine")}</p>
      <div className="grid w-full max-w-[420px] gap-2 sm:max-w-none sm:grid-flow-col sm:justify-center">
        <ButtonLink href="/trips" large>{t("seeTrips")}</ButtonLink><ButtonLink href="/things-to-do" variant="outline" large>{t("things")}</ButtonLink><ButtonLink href="/plan" variant="outline" large>{t("planKotiya")}</ButtonLink>
      </div>
      {saved.length > 0 && <p className="text-mute">{t("youSaved", { n: saved.length })} {saved.map((id, i) => <span key={id}>{i ? ", " : ""}<Link href={`/things-to-do/${id}`} className="underline">{names[id]}</Link></span>)}</p>}
    </div>);

  const ext = p?.extras ?? [], days = p?.days ?? [], s = p?.sums;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="grid gap-6">
        <section className="grid gap-3 rounded-[24px] bg-card p-5">
          <H2>{t("roundTrip")}</H2>
          {p?.trip ? <div className="grid grid-cols-[88px_1fr] gap-3 sm:grid-cols-[120px_1fr_auto]">
            <span className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-tint">{p.trip.image && <Image src={`/img/${p.trip.image}.jpg`} alt="" fill sizes="120px" className="object-cover" />}</span>
            <span className="grid content-start gap-0.5"><b className="font-semibold">{r(p.trip.title)}</b>{p.trip.summary.slice(0, 2).map((x, i) => <small key={i} className="text-small text-mute">{r(x)}</small>)}
              <span className="flex gap-4"><Link href={p.trip.href} className={link}>{t("change")}</Link><button type="button" onClick={() => B.setTrip(null)} className={link}>{t("remove")}</button></span></span>
            <b className="col-start-2 font-semibold tabular-nums sm:col-start-3">{formatMoney(p.trip.price)}</b>
          </div> : b.trip ? <p className="text-mute">{t("working")}</p>
            : <div className="flex flex-wrap items-center justify-between gap-3"><p>{t("noTrip")}</p><ButtonLink href="/trips" variant="outline">{t("seeTrips")}</ButtonLink></div>}
          {ext.length > 0 && <><p className="mt-2 text-small font-semibold text-mute">{p?.trip ? t("added") : t("waiting")}</p>
            <ul className="grid">{ext.map((e) => <Row key={e.id} id={e.id} name={e.name} image={e.image} off={!e.onRoute} price={e.price} onRemove={() => B.remove(e.id)}
              line={e.included ? t("ticketIncluded", { day: e.dayLabel ?? "" }) : e.onRoute ? e.dayLabel ?? t("onRoute") : ""}
              note={e.onRoute ? null : p?.trip ? t("notOnRoute", { name: p.trip.name }) : t("pickTrip")}
              extra={!e.onRoute && e.dayTrip ? <button type="button" onClick={() => B.update(e.id, { kind: "day", date: null, ppl: p?.trip?.people ?? 2, zone: null })}
                className="inline-flex min-h-[44px] items-center font-medium text-ink underline">{t("makeDayTrip")}</button> : null} />)}</ul></>}
          {p?.trip && !ext.length && <p className="text-mute">{t("addOnRoute")} <Link href="/things-to-do" className="underline">{t("browse")}</Link></p>}
        </section>

        <section className="grid gap-3 rounded-[24px] bg-card p-5">
          <H2>{t("dayTrips")}</H2>
          {days.length ? <ul className="grid">{days.map((d) => <Row key={d.id} id={d.id} name={d.name} image={d.image} price={d.price} onRemove={() => B.remove(d.id)}
            line={t("dayLine", { option: d.option, date: d.date ? day(d.date) : t("noDate") }) + (d.zone ? t("pickup", { zone: d.zone }) : "")}
            extra={<Stepper label={t("people")} unit={t("person")} value={d.ppl} min={1} max={12} onChange={(v) => B.update(d.id, { ppl: v })} />} />)}</ul>
            : b.items.some((i) => i.kind === "day") ? <p className="text-mute">{t("working")}</p>
            : <p className="text-mute">{t("noneYet")} <Link href="/things-to-do" className="underline">{t("findDayTrip")}</Link></p>}
        </section>

        {saved.length > 0 && <section className="grid gap-3"><H2>{t("savedIdeas")}</H2>
          <div className="flex flex-wrap gap-2">{saved.map((id) => <Link key={id} href={`/things-to-do/${id}`} className="inline-flex min-h-[44px] items-center rounded-full bg-card px-4 shadow-[inset_0_0_0_1px_var(--color-sand)]">{names[id]}</Link>)}</div></section>}
      </div>

      <aside aria-label={t("summary")} className="grid gap-3 rounded-[24px] bg-card p-5 lg:sticky lg:top-24">
        <H2>{t("summary")}</H2>
        {s ? <>
          <dl className="grid tabular-nums">
            {p?.trip && <Line k={p.trip.name} v={s.trip} />}{s.extras > 0 && <Line k={t("added")} v={s.extras} />}{s.days > 0 && <Line k={t("dayTrips")} v={s.days} />}
            <div className="flex justify-between gap-3 py-2 font-semibold"><dt>{t("total")}</dt><dd>{formatMoney(s.total)}</dd></div>
          </dl>
          <p className="flex items-baseline justify-between rounded-[16px] bg-lime px-4 py-3"><span className="font-semibold">{t("payNow")}</span><b className="text-[24px] font-medium tabular-nums">{formatMoney(s.now)}</b></p>
          <p className="text-small text-mute">{s.trip ? t("restLine", { trip: p?.trip ? "yes" : "no", days: s.days ? "yes" : "no", money: formatMoney(s.rest) }) : t("daysFull")}</p>
          {s.now > 0 && <ButtonLink href="/basket/checkout" large full chevron>{t("toCheckout")}</ButtonLink>}
          {p?.trip && <SendPlan path={`/trips/${p.trip.slug}?${p.trip.query.replace(/^trip=[^&]*&?/, "")}`} q={p.trip.query} title={p.trip.name} />}
          <p className="flex gap-2 text-small"><Icon name="tick" size={16} className="mt-0.5 shrink-0" />{s.trip ? t("refundTrip") : t("freeCancel")}</p>
        </> : <p className="text-mute">{t("working")}</p>}
      </aside>
      {/* Phone checkout bar (mockup .cbar) */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 rounded-t-[20px] bg-[#14140F] px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2.5 lg:hidden">
        <span className="text-[14px] text-[#C9C9BC] tabular-nums">{t("payNow")} <b className="ml-1.5 text-[20px] font-medium text-lime">{s ? formatMoney(s.now) : "…"}</b></span>
        {s && s.now > 0 ? <Link href="/basket/checkout" className="inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-lime px-5 font-semibold text-ink">{t("checkout")}</Link>
          : <span aria-disabled="true" className="inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-lime px-5 font-semibold text-ink opacity-45">{t("checkout")}</span>}
      </div>
    </div>
  );
}

function Line({ k, v }: { k: string; v: number }) {
  const formatMoney = useMoney(); // prices in the visitor's currency
  return <div className="flex justify-between gap-3 border-b border-line py-2"><dt>{k}</dt><dd>{formatMoney(v)}</dd></div>;
}

function Row({ id, name, image, line, note, off, price, onRemove, extra }: { id: string; name: string; image: string | null; line: string; note?: string | null; off?: boolean; price: number | null; onRemove: () => void; extra?: React.ReactNode }) {
  const formatMoney = useMoney(), t = useTranslations("Basket.View"); // prices in the visitor's currency
  return (
    <li className={`grid grid-cols-[64px_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 border-t border-line py-3 ${off ? "text-mute" : ""}`}>
      <Link href={`/things-to-do/${id}`} className="relative aspect-square overflow-hidden rounded-[12px] bg-tint" aria-hidden tabIndex={-1}>{image && <Image src={`/img/${image}.jpg`} alt="" fill sizes="64px" className="object-cover" />}</Link>
      <span className="grid gap-1"><Link href={`/things-to-do/${id}`} className="-my-2.5 flex min-h-[44px] items-center font-semibold">{name}</Link>{line && <small className="text-small text-mute">{line}</small>}{note && <small className="text-small">{note}</small>}</span>
      <span className="grid justify-items-end"><b className="whitespace-nowrap font-semibold tabular-nums">{price == null ? "–" : price === 0 ? t("included") : formatMoney(price)}</b>
        <button type="button" onClick={onRemove} aria-label={t("removeName", { name })} className="min-h-[44px] text-small underline">{t("remove")}</button></span>
      {extra && <div className="col-span-3 sm:col-span-2 sm:col-start-2">{extra}</div>}
    </li>
  );
}
