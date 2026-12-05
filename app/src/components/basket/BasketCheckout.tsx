"use client";
import { useActionState, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useRender } from "@/i18n/useRender";
import { useBasket } from "@/lib/basket/useBasket";
import { checkoutBasket, priceBasketAction, type CheckoutState } from "@/lib/basket/actions";
import type { PricedBasket } from "@/lib/basket/price";
import { bookingRules } from "@/lib/booking/rules";
import { formatMoney } from "@/lib/pricing/currency";
import { GuestFields, input, keep, noSub, readWish } from "@/components/booking/BookForm";
import { ChargedInUsd } from "@/components/booking/ChargedInUsd";
import { AskButton } from "@/components/site/AskButton";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const day = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });

/** One checkout for the whole basket (mockup cCheckout): what you pay now, the dates, you, how to pay. Priced again on the server. */
export function BasketCheckout({ open, card, dep, minArrival, minDay }: { open: boolean; card: boolean; dep: number; minArrival: string; minDay: string }) {
  const B = useBasket(), key = JSON.stringify(B.basket), t = useTranslations("Basket.Checkout"), tb = useTranslations("Book"), tk = useTranslations("Basket"), tr = useTranslations("Rules"), r = useRender();
  const [P, setP] = useState<{ key: string; p: PricedBasket } | null>(null);
  const [state, act, busy] = useActionState<CheckoutState, FormData>(checkoutBasket, null);
  // Priced on the server; again after "The price changed …", so the page shows the new price.
  useEffect(() => { let live = true; priceBasketAction(JSON.parse(key)).then((p) => { if (live) setP({ key, p }); }); return () => { live = false; }; }, [key, state?.price]);
  const wish = useSyncExternalStore(noSub, readWish, () => "");
  // Booked: empty the basket only now, then go to the card page or My booking.
  useEffect(() => { if (state?.go) { B.clear(); window.location.assign(state.go); } }, [state?.go]); // eslint-disable-line react-hooks/exhaustive-deps
  const bad = (f: string) => (state?.field === f ? true : undefined);
  const back = <Link href="/basket" className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> {tk("heading")}</Link>;

  if (state?.go) return <p role="status" className="py-16 text-center text-lead">{t("booked")}</p>;
  const p = P?.key === key ? P.p : null;
  if (!p) return <div>{back}<p className="mt-6 text-mute">{tk("View.working")}</p></div>;
  const s = p.sums, T = p.trip, off = p.extras.filter((e) => !e.onRoute);
  if (!T && !p.days.length) return (
    <div className="mx-auto grid max-w-[560px] gap-3">{back}
      <h1 className="text-[clamp(30px,4vw,46px)] font-medium tracking-tight">{t("nothing")}</h1>
      <p className="text-mute">{t("nothingLine")}</p>
      <div className="flex flex-wrap gap-2"><ButtonLink href="/trips">{tk("View.seeTrips")}</ButtonLink><ButtonLink href="/things-to-do" variant="outline">{tk("View.things")}</ButtonLink></div>
    </div>);
  const payInFull = s.rest === 0, say = (k: Parameters<typeof tr>[0], v?: Record<string, string | number>) => tr(k, v);
  const rules = T ? [...bookingRules({ payInFull: false, trip: true, own: T.own, dep }, say), ...(p.days.length ? [t("daysRule")] : [])]
    : bookingRules({ payInFull: true, trip: false, own: false, dep }, say);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start">
      <div>{back}
        <p className="mt-2 text-small text-mute">{t("checkout")}</p>
        <h1 className="text-[clamp(30px,4vw,46px)] font-medium leading-tight tracking-tight">{t("payNow", { money: formatMoney(s.now) })}</h1>
        <div className="mt-3 grid gap-1 rounded-[16px] bg-tint p-4 text-[15px] tabular-nums">
          {T && <span>{r(T.title)} · {r(T.summary[0])}</span>}
          {p.extras.filter((e) => e.onRoute && e.price).map((e) => <span key={e.id}>{e.name} · {e.dayLabel} · <span className="whitespace-nowrap">{formatMoney(e.price!)}</span></span>)}
          {p.days.map((d) => <span key={d.id}>{d.name} · {t("people", { n: d.ppl })} · <span className="whitespace-nowrap">{formatMoney(d.price)}</span></span>)}
          <span>{t.rich("total", { money: formatMoney(s.total), b: (x) => <b className="font-semibold">{x}</b> })}{s.rest ? <> · {t("restOnArrival", { money: formatMoney(s.rest) })}</> : null}</span>
        </div>
        <p className="mt-2 text-small text-mute">{T ? t("deposit", { dep, extras: s.extras ? "yes" : "no", days: p.days.length ? "yes" : "no" }) : tk("View.daysFull")}</p>
        {off.length > 0 && <p className="mt-2 rounded-[14px] bg-card p-3 text-small">{t("notIn", { names: off.map((e) => e.name).join(", ") })} {T ? t("notRoute") : t("addTrip")}</p>}
      </div>
      <section aria-label={tb("yourDetails")} className="rounded-[28px] bg-card p-5 lg:sticky lg:top-24">
        {!open ? <div className="grid gap-3"><h2 className="text-[24px] font-medium tracking-tight">{tb("soonTitle")}</h2><p>{tb("soonLine")}</p><AskButton>{tb("soonButton")}</AskButton></div>
          : <form onSubmit={keep(act)} className="grid gap-4" noValidate>
            <input type="hidden" name="basket" value={key} />
            <input type="hidden" name="seen" value={s.total} />
            <input type="hidden" name="wish" value={T ? wish : ""} />
            {T && <label className="grid gap-1"><b className="font-semibold">{t("arrive")}</b>
              <input type="date" name="date" required min={minArrival} aria-invalid={bad("date")} className={input} /></label>}
            {p.days.map((d) => <label key={d.id} className="grid gap-1"><b className="font-semibold">{t("whichDay", { name: d.name })}</b>
              <input type="date" name={`day-${d.id}`} required min={minDay} defaultValue={d.date && d.date >= minDay ? d.date : ""} aria-invalid={bad(`day-${d.id}`)} className={input} />
              {d.date && d.date >= minDay && <small className="text-small text-mute">{t("asPicked", { date: day(d.date) })}</small>}</label>)}
            {p.days.length > 0 && <label className="grid gap-1"><b className="font-semibold">{t("hotel")}</b>
              <input name="hotel" autoComplete="off" placeholder={t("hotelPh")} aria-invalid={bad("hotel")} className={input} /></label>}
            <ChargedInUsd />
            <GuestFields bad={bad} card={card} rules={rules} wish={T ? wish : ""} />
            {state?.error && <p role="alert" className="flex gap-2 rounded-[14px] bg-[#FFF1E0] p-3 font-medium"><Icon name="close" className="mt-0.5 shrink-0" />{state.error}</p>}
            <button type="submit" disabled={busy} className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-lime px-6 text-[17px] font-medium tabular-nums disabled:opacity-60">
              {busy ? tb("saving") : t("book", { money: formatMoney(s.now), full: payInFull ? "yes" : "no" })} <Icon name="chev" /></button>
            <p className="text-center text-small text-mute">{[p.days.length ? t("confirmDays") : "", T ? t("confirmTrip") : "", tb("nothingCharged")].filter(Boolean).join(" ")}</p>
          </form>}
      </section>
    </div>
  );
}
