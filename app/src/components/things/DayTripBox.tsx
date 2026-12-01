"use client";
import { useState } from "react";
import { experiencePrice, formatMoney } from "@/lib/pricing";
import type { Thing } from "@/lib/data/things";
import { Stepper } from "@/components/ui/Stepper";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import data from "@/content/things-data.json";

const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

/** "Book as a day trip" (or "Add it to your trip"): option, people, pickup and the price. Dates and paying come with booking (step 6). */
export function DayTripBox({ x }: { x: Thing }) {
  const [opt, setOpt] = useState(0), [ppl, setPpl] = useState(2), [zone, setZone] = useState<string | null>(null);
  const o = x.options[opt] ?? x.options[0];
  if (!o) return null;
  const total = experiencePrice({ id: x.id, name: x.name, priceFor2Usd: o.priceFor2Usd, extraPersonUsd: o.extraPersonUsd }, ppl);
  const extra = o.extraPersonUsd ? `+ ${formatMoney(o.extraPersonUsd)} for each extra person` : "Same price for up to the boat's limit";
  const q = new URLSearchParams({ do: x.id, option: String(opt), people: String(ppl), ...(zone ? { pickup: zone } : {}) });
  return (
    <div id="book" className="grid scroll-mt-28 gap-4 rounded-[28px] bg-card p-5">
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
        <div><b className="text-small text-mute">Pickup</b>
          <div role="group" aria-label="Pickup" className="mt-2 flex flex-wrap gap-2">{data.pickupZones.map((z) => <button key={z} type="button" aria-pressed={zone === z} onClick={() => setZone(z)} className={`min-h-[44px] rounded-full px-4 ${zone === z ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>{z}</button>)}</div></div>
        <p className="text-[22px] font-medium tabular-nums">{formatMoney(total)} <small className="text-base font-normal text-mute">for {people(ppl)} · sample</small></p>
        <p className="-mt-3 text-small text-mute">{extra}</p>
        <p className="flex gap-2 text-small"><Icon name="tick" size={16} className="mt-0.5 shrink-0" />We confirm within 24 h · free cancellation until 24 h before</p>
        <ButtonLink href={`/book?${q}`} large full chevron>Book {formatMoney(total)}</ButtonLink>
        <p className="text-center text-small text-mute">You pick the date on the next step.</p>
      </> : <>
        <p className="text-[22px] font-medium tabular-nums">{formatMoney(o.priceFor2Usd)} <small className="text-base font-normal text-mute">for 1–2 · sample</small></p>
        <p className="-mt-3 text-small text-mute">{extra}</p>
        <p>Done on the way, as part of a round trip.</p>
        <ButtonLink href={`/plan?want=${x.id}`} large full chevron>Plan a trip with this</ButtonLink>
      </>}
    </div>
  );
}
