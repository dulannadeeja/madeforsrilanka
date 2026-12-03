"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import { useEffect, useState, useSyncExternalStore } from "react";
import { experiencePrice, } from "@/lib/pricing";
import type { Thing } from "@/lib/data/things";
import { Stepper } from "@/components/ui/Stepper";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import data from "@/content/things-data.json";
import { AddThingButton } from "@/components/basket/BasketButtons";

const DAYS = 14;
/** Today in Sri Lanka (UTC+5:30) as YYYY-MM-DD, read only in the browser so a cached page never shows old dates. */
const lkToday = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
const noop = () => () => {};
type Day = { iso: string; wd: string; label: string; n: number; off: boolean };
function nextDays(today: string, months: number[] | null): Day[] {
  const t0 = Date.parse(today + "T00:00:00Z");
  return Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(t0 + (i + 1) * 86400_000), f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
    return { iso: d.toISOString().slice(0, 10), wd: i === 0 ? "Tmrw" : f({ weekday: "short" }), label: f({ weekday: "long", day: "numeric", month: "long" }), n: d.getUTCDate(),
      off: !!months && !months.includes(d.getUTCMonth()) };
  });
}

const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

/**
 * "Book as a day trip" (or "Add it to your trip"): option, people, the next 14 days, pickup and the price (mockup aBox()).
 * Days outside the months it runs are greyed out. We do not show seats left: our crew confirms each booking within 24 h.
 * On phones a dark price bar stays at the bottom and scrolls back to this box.
 */
export function DayTripBox({ x }: { x: Thing }) {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const [opt, setOpt] = useState(0), [ppl, setPpl] = useState(2), [zone, setZone] = useState<string | null>(null), [pick, setPick] = useState<string | null>(null);
  const today = useSyncExternalStore(noop, lkToday, () => null);
  const days = today ? nextDays(today, x.months) : [];
  const date = days.find((d) => d.iso === pick && !d.off)?.iso ?? days.find((d) => !d.off)?.iso ?? null;
  const chosen = days.find((d) => d.iso === date);
  useEffect(() => { if (!x.isDayTrip) return; document.body.dataset.bar = ""; return () => { delete document.body.dataset.bar; }; }, [x.isDayTrip]);
  const o = x.options[opt] ?? x.options[0];
  if (!o) return null;
  const total = experiencePrice({ id: x.id, name: x.name, priceFor2Usd: o.priceFor2Usd, extraPersonUsd: o.extraPersonUsd }, ppl);
  const extra = o.extraPersonUsd ? `+ ${formatMoney(o.extraPersonUsd)} for each extra person` : "Same price for up to the boat's limit";
  const q = new URLSearchParams({ do: x.id, option: String(opt), people: String(ppl), ...(date ? { from: date } : {}), ...(zone ? { pickup: zone } : {}) });
  return (
    <div id="book" className="grid scroll-mt-28 grid-cols-[minmax(0,1fr)] gap-4 rounded-[28px] bg-card p-5">
      <h2 className="text-[24px] font-medium tracking-tight">{x.isDayTrip ? "Book as a day trip" : "Add it to your trip"}</h2>
      <div role="group" aria-label="Choose" className="grid gap-2">
        <b className="text-small text-mute">Choose</b>
        {x.options.map((p, i) => (
          <button key={p.name} type="button" aria-pressed={opt === i} onClick={() => setOpt(i)}
            className={`flex min-h-[56px] items-center justify-between gap-3 rounded-[16px] px-4 py-2 text-left ${opt === i ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
            <span className="grid"><b className="font-semibold">{p.name}</b>{p.detail && <small className="text-small text-mute">{p.detail}</small>}</span>
            <span className="grid text-right tabular-nums">{formatMoney(p.priceFor2Usd)}<small className="text-small text-mute">for 1–2</small></span>
          </button>
        ))}
      </div>
      {x.isDayTrip ? <>
        <Stepper label="People" unit="person" value={ppl} min={1} max={12} onChange={setPpl} />
        <div><b className="text-small text-mute">When</b>
          <div role="group" aria-label="Dates" className="-mx-1 mt-2 flex snap-x gap-1.5 overflow-x-auto px-1 pb-1">
            {today ? days.map((d) => (
              <button key={d.iso} type="button" disabled={d.off} aria-pressed={date === d.iso} aria-label={`${d.label}: ${d.off ? "not running" : "open"}`} onClick={() => setPick(d.iso)}
                className={`grid min-h-[64px] w-[52px] shrink-0 snap-start place-items-center rounded-[14px] py-1.5 text-center leading-tight ${date === d.iso ? "bg-ink text-white" : d.off ? "bg-tint text-mute" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>
                <span className="text-small">{d.wd}</span><b className="text-[18px] font-semibold tabular-nums">{d.n}</b><small className="text-small">{d.off ? "–" : "Open"}</small>
              </button>)) : <span className="min-h-[64px] w-full rounded-[14px] bg-tint" aria-hidden />}
          </div>
          {x.offNote && days.some((d) => d.off) && <p className="mt-2 flex gap-2 text-small text-mute"><Icon name="close" size={16} className="mt-0.5 shrink-0" />{x.offNote}</p>}
        </div>
        <div><b className="text-small text-mute">Pickup</b>
          <div role="group" aria-label="Pickup" className="mt-2 flex flex-wrap gap-2">{data.pickupZones.map((z) => <button key={z} type="button" aria-pressed={zone === z} onClick={() => setZone(z)} className={`min-h-[44px] rounded-full px-4 ${zone === z ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>{z}</button>)}</div></div>
        {today && <p className={`text-small font-semibold ${chosen ? "" : "text-[#9A3412]"}`}>{chosen ? `Open on ${chosen.label}` : "Not running in the next two weeks. Ask us on WhatsApp."}</p>}
        <p className="text-[22px] font-medium tabular-nums">{formatMoney(total)} <small className="text-base font-normal text-mute">for {people(ppl)}</small></p>
        <p className="-mt-3 text-small text-mute">{extra}</p>
        <p className="flex gap-2 text-small"><Icon name="tick" size={16} className="mt-0.5 shrink-0" />We confirm within 24 h · free cancellation until 24 h before</p>
        <ButtonLink href={`/book?${q}`} large full chevron>Book {formatMoney(total)}</ButtonLink>
        <AddThingButton item={{ id: x.id, kind: "day", opt, ppl, date, zone }} />
        <p className="text-center text-small text-mute">You can change the date on the next step.</p>
        <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 rounded-t-[20px] bg-[#14140F] px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2.5 lg:hidden">
          <span className="text-[14px] text-[#C9C9BC] tabular-nums"><b className="mr-1.5 text-[20px] font-medium text-lime">{formatMoney(total)}</b>for {people(ppl)}</span>
          <button type="button" onClick={() => document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "center" })}
            className="min-h-[44px] shrink-0 rounded-full bg-lime px-5 font-semibold text-ink">{chosen ? "Pick date and book" : "Choose a date"}</button>
        </div>
      </> : <>
        <p className="text-[22px] font-medium tabular-nums">{formatMoney(o.priceFor2Usd)} <small className="text-base font-normal text-mute">for 1–2</small></p>
        <p className="-mt-3 text-small text-mute">{extra}</p>
        <p>Done on the way, as part of a round trip.</p>
        <ButtonLink href={`/plan?want=${x.id}`} large full chevron>Plan a trip with this</ButtonLink>
        <AddThingButton item={{ id: x.id, kind: "extra", opt }} />
      </>}
    </div>
  );
}
