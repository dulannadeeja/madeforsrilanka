"use client";
import { useActionState, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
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
const ppl = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

/** One checkout for the whole basket (mockup cCheckout): what you pay now, the dates, you, how to pay. Priced again on the server. */
export function BasketCheckout({ open, card, dep, minArrival, minDay }: { open: boolean; card: boolean; dep: number; minArrival: string; minDay: string }) {
  const B = useBasket(), key = JSON.stringify(B.basket);
  const [P, setP] = useState<{ key: string; p: PricedBasket } | null>(null);
  useEffect(() => { let live = true; priceBasketAction(JSON.parse(key)).then((p) => { if (live) setP({ key, p }); }); return () => { live = false; }; }, [key]);
  const [state, act, busy] = useActionState<CheckoutState, FormData>(checkoutBasket, null);
  const wish = useSyncExternalStore(noSub, readWish, () => "");
  // Booked: empty the basket only now, then go to the card page or My booking.
  useEffect(() => { if (state?.go) { B.clear(); window.location.assign(state.go); } }, [state?.go]); // eslint-disable-line react-hooks/exhaustive-deps
  const bad = (f: string) => (state?.field === f ? true : undefined);
  const back = <Link href="/basket" className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> Basket</Link>;

  if (state?.go) return <p role="status" className="py-16 text-center text-lead">Booked. Opening your booking…</p>;
  const p = P?.key === key ? P.p : null;
  if (!p) return <div>{back}<p className="mt-6 text-mute">Working out the price…</p></div>;
  const s = p.sums, T = p.trip, off = p.extras.filter((e) => !e.onRoute);
  if (!T && !p.days.length) return (
    <div className="mx-auto grid max-w-[560px] gap-3">{back}
      <h1 className="text-[clamp(30px,4vw,46px)] font-medium tracking-tight">Nothing to book yet</h1>
      <p className="text-mute">Add a round trip or a day trip to your basket first.</p>
      <div className="flex flex-wrap gap-2"><ButtonLink href="/trips">See ready trips</ButtonLink><ButtonLink href="/things-to-do" variant="outline">Things to do</ButtonLink></div>
    </div>);
  const payInFull = s.rest === 0;
  const rules = T ? [...bookingRules({ payInFull: false, trip: true, own: T.own, dep }), ...(p.days.length ? ["Day trips are paid in full now. Free cancellation until 24 hours before."] : [])]
    : bookingRules({ payInFull: true, trip: false, own: false, dep });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start">
      <div>{back}
        <p className="mt-2 text-small text-mute">Checkout</p>
        <h1 className="text-[clamp(30px,4vw,46px)] font-medium leading-tight tracking-tight">Pay {formatMoney(s.now)} now</h1>
        <div className="mt-3 grid gap-1 rounded-[16px] bg-tint p-4 text-[15px] tabular-nums">
          {T && <span>{T.title} · {T.summary[0]}</span>}
          {p.extras.filter((e) => e.onRoute && e.price).map((e) => <span key={e.id}>{e.name} · {e.dayLabel} · <span className="whitespace-nowrap">{formatMoney(e.price!)}</span></span>)}
          {p.days.map((d) => <span key={d.id}>{d.name} · {ppl(d.ppl)} · <span className="whitespace-nowrap">{formatMoney(d.price)}</span></span>)}
          <span>Total <b className="font-semibold">{formatMoney(s.total)}</b>{s.rest ? <> · rest {formatMoney(s.rest)} on arrival</> : null}</span>
        </div>
        <p className="mt-2 text-small text-mute">{T ? `${dep}% deposit on the round trip${s.extras ? " and the things added to its days" : ""}${p.days.length ? ", day trips in full" : ""}.` : "Day trips are paid in full."}</p>
        {off.length > 0 && <p className="mt-2 rounded-[14px] bg-card p-3 text-small">Not in this booking: {off.map((e) => e.name).join(", ")}. {T ? "They are not on your route. Ask us and we fit them in." : "Add a round trip to add them."}</p>}
      </div>
      <section aria-label="Your details" className="rounded-[28px] bg-card p-5 lg:sticky lg:top-24">
        {!open ? <div className="grid gap-3"><h2 className="text-[24px] font-medium tracking-tight">Online booking opens soon</h2><p>Talk to us and we book this for you, at this price.</p><AskButton>Talk to us on WhatsApp</AskButton></div>
          : <form onSubmit={keep(act)} className="grid gap-4" noValidate>
            <input type="hidden" name="basket" value={key} />
            <input type="hidden" name="wish" value={T ? wish : ""} />
            {T && <label className="grid gap-1"><b className="font-semibold">When do you arrive?</b>
              <input type="date" name="date" required min={minArrival} aria-invalid={bad("date")} className={input} /></label>}
            {p.days.map((d) => <label key={d.id} className="grid gap-1"><b className="font-semibold">{d.name}: which day?</b>
              <input type="date" name={`day-${d.id}`} required min={minDay} defaultValue={d.date && d.date >= minDay ? d.date : ""} aria-invalid={bad(`day-${d.id}`)} className={input} />
              {d.date && d.date >= minDay && <small className="text-small text-mute">{day(d.date)}, as you picked</small>}</label>)}
            {p.days.length > 0 && <label className="grid gap-1"><b className="font-semibold">Hotel for pickups</b>
              <input name="hotel" autoComplete="off" placeholder="Hotel name, or the town" aria-invalid={bad("hotel")} className={input} /></label>}
            <ChargedInUsd />
            <GuestFields bad={bad} card={card} rules={rules} wish={T ? wish : ""} />
            {state?.error && <p role="alert" className="flex gap-2 rounded-[14px] bg-[#FFF1E0] p-3 font-medium"><Icon name="close" className="mt-0.5 shrink-0" />{state.error}</p>}
            <button type="submit" disabled={busy} className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-lime px-6 text-[17px] font-medium tabular-nums disabled:opacity-60">
              {busy ? "Saving…" : `Book · ${formatMoney(s.now)} ${payInFull ? "to pay" : "now"}`} <Icon name="chev" /></button>
            <p className="text-center text-small text-mute">{p.days.length ? "Day trips: we confirm within 24 hours. " : ""}{T ? "Round trip: confirmed on WhatsApp within a day. " : ""}Nothing is charged on this page.</p>
          </form>}
      </section>
    </div>
  );
}
