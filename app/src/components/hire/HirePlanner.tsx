"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { depositUsd, experiencePrice, get, leg, MAX_DRIVE_MINUTES, priceHire, vehicleFor, type HirePlan, type HireRow, type LegTable } from "@/lib/pricing";
import { driveTime } from "@/lib/trips/days";
import type { HireData } from "@/lib/data/fleet";
import { Stepper } from "@/components/ui/Stepper";
import { RouteMap } from "@/components/ui/RouteMap";
import { Sheet } from "@/components/ui/Sheet";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TalkSheet } from "@/components/site/TalkToUs";

type Day = { p: string; out?: boolean };
type H = { adults: number; kids: number; start: string; end: string; date: string; x4: boolean; d: Day[]; adds: Record<number, string[]> };
/** The sample route the page opens with (the mockup's). */
const FIRST: H = { adults: 2, kids: 0, start: "airport", end: "airport", date: "", x4: false, d: [{ p: "sigiriya" }, { p: "sigiriya", out: true }, { p: "kandy" }, { p: "ella" }, { p: "galle" }], adds: {} };
const MAX_GUESTS = 10;

/** Car and driver-guide by the day (hire-fleet-plan.md, decisions.md 2026-12-01). The price is the price engine's priceHire. */
export function HirePlanner({ data }: { data: HireData }) {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const [h, setH] = useState<H>(FIRST), [sheet, setSheet] = useState(false), [talk, setTalk] = useState(false);
  // Lift the "Talk to us" button above the price bar on phones.
  useEffect(() => { document.body.dataset.bar = ""; return () => { delete document.body.dataset.bar; }; }, []);
  const legs: LegTable = useMemo(() => new Map(data.legs), [data.legs]);
  const name = (id: string) => data.stops.find((s) => s.id === id)?.name ?? id;
  const guests = h.adults + h.kids, s = data.settings, maxDays = get(s, "hire.max_days"), kmDay = get(s, "hire.km_included_per_day");
  const plan: HirePlan = { adults: h.adults, children: h.kids, start: h.start, end: h.end, days: h.d.map((x) => ({ sleepAt: x.p, dayOut: x.out })), addOns: h.adds };
  const p = priceHire(plan, s, data.vehicles, legs, data.coords, data.prices);
  const v = vehicleFor(guests, data.vehicles), car = data.cars.find((c) => c.id === v.id)!;
  const one = p.dayCount === 1;
  const set = (x: Partial<H>) => setH((o) => ({ ...o, ...x }));
  const setDay = (i: number, x: Partial<Day>) => set({ d: h.d.map((d, j) => (j === i ? { ...d, ...x } : d)) });
  const removeDay = (i: number) => set({ d: h.d.filter((_, j) => j !== i), adds: Object.fromEntries(Object.entries(h.adds).filter(([k]) => +k !== i).map(([k, a]) => [+k > i ? +k - 1 : +k, a])) });
  const lastPlace = () => (h.d.length ? p.rows[h.d.length - 1].to : h.start);
  const addDay = () => set({ d: [...h.d, { p: lastPlace(), out: true }] });
  // "Add a night in between": the stop that makes the longer half shortest (mockup hMid).
  const split = (r: HireRow) => {
    let best: [string, number] | null = null;
    for (const c of data.stops) { if (c.id === r.from || c.id === r.to) continue;
      const x = leg(r.from, c.id, legs, data.coords), y = leg(c.id, r.to, legs, data.coords); if (!x || !y) continue;
      const m = Math.max(x[1], y[1]); if (!best || m < best[1]) best = [c.id, m]; }
    if (best) set({ d: [...h.d.slice(0, r.index), { p: best[0] }, ...h.d.slice(r.index)], adds: Object.fromEntries(Object.entries(h.adds).map(([k, a]) => [+k >= r.index ? +k + 1 : +k, a])) });
  };
  const toggleAdd = (i: number, id: string) => { const a = h.adds[i] ?? []; set({ adds: { ...h.adds, [i]: a.includes(id) ? a.filter((x) => x !== id) : [...a, id] } }); };
  const ids = p.rows.reduce<string[]>((a, r) => (a[a.length - 1] === r.to ? a : [...a, r.to]), [p.rows[0]?.from ?? h.start]).filter((x, i, a) => a.indexOf(x) === i);
  const passBy = (a: string, b: string) => legs.get([a, b].sort().join("|"))?.passBy;
  const rounded = p.lines[0].amount - v.dayRateUsd * p.dayCount;
  const label: Record<string, [string, string]> = {
    dayRate: [`${car.name} and driver-guide · ${p.dayCount} day${p.dayCount > 1 ? "s" : ""}`, `${formatMoney(v.dayRateUsd)} a day · ${kmDay} km a day included${rounded ? " · total rounded up to the nearest USD 5" : ""}`],
    extraKm: ["Extra km", p.extraKm ? `${p.extraKm} km over ${kmDay * p.dayCount} km · ${formatMoney(v.extraKmUsd * 100)} per 100 km` : `about ${p.km} km in all · within the ${kmDay * p.dayCount} km included`],
    tolls: ["Expressway tolls", p.lines.find((l) => l.key === "tolls")!.amount ? "for the planned route" : "no expressway on this route"],
    driverStay: ["Driver-guide's stay", p.dayCount > 1 ? `${p.dayCount - 1} night${p.dayCount > 2 ? "s" : ""} · ${formatMoney(get(s, "driver.stay_per_night"))} a night` : "no nights"],
    addOns: ["Things to do", Object.values(h.adds).flat().map((x) => data.things[x]?.name).filter(Boolean).join(", ")],
  };
  const pay = one ? p.total : depositUsd(p.total, s);
  const bookHref = `/book?${new URLSearchParams({ hire: h.d.map((d) => d.p + (d.out ? "*" : "")).join(","), start: h.start, end: h.end, adults: String(h.adults), kids: String(h.kids), ...(h.date ? { from: h.date } : {}), ...(h.x4 ? { x4: "1" } : {}) })}`;
  const sel = (value: string, onChange: (v: string) => void, l: string, disabled?: boolean) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={l} disabled={disabled} className="min-h-[46px] w-full rounded-[14px] bg-tint px-3 disabled:opacity-60 sm:w-auto">
      {data.stops.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
    </select>);
  const price = () => (
    <div>
      <h2 className="text-[24px] font-medium tracking-tight">Your price</h2>
      <dl className="mt-2">{p.lines.map((l) => (
        <div key={l.key} className="flex items-start justify-between gap-3 border-b border-line py-3"><dt><span className="block">{label[l.key][0]}</span><small className="text-small text-mute">{label[l.key][1]}</small></dt><dd className="shrink-0 tabular-nums">{formatMoney(l.amount)}</dd></div>))}
      </dl>
      <div className="mt-3 flex items-center justify-between rounded-[16px] bg-lime px-4 py-3 text-[22px] font-medium"><span>Total</span><span className="tabular-nums" data-total>{formatMoney(p.total)}</span></div>
      <p className="mt-2 text-small text-mute">{formatMoney(p.perPerson)} per person</p>
      <div className="mt-3 grid gap-2">
        <ButtonLink href={bookHref} large full chevron>{one ? "Book and pay" : `Book with a ${get(s, "booking.deposit_percent")}% deposit`}</ButtonLink>
        <small className="text-center text-small text-mute">{one ? `Pay now ${formatMoney(pay)} · free cancellation until 24 hours before` : `Deposit now ${formatMoney(pay)} · the rest when you arrive`}</small>
        <Button variant="outline" large full onClick={() => setTalk(true)}>Ask us on WhatsApp</Button>
      </div>
      <p className="mt-3 text-center"><Link href="/plan" className="inline-flex min-h-[44px] items-center underline">Want us to book hotels too? Make it a planned trip</Link></p>
    </div>);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
      <div className="grid gap-6">
        <section className="rounded-[24px] bg-card p-5">
          <h2 className="text-[24px] font-medium tracking-tight">Your group</h2>
          <Stepper label="Adults" unit="adult" value={h.adults} min={1} max={MAX_GUESTS - h.kids} onChange={(x) => set({ adults: x })} />
          <Stepper label="Children" hint="0–17" unit="child" value={h.kids} min={0} max={MAX_GUESTS - h.adults} onChange={(x) => set({ kids: x })} />
          <div className="mt-2 flex items-center gap-3 rounded-[16px] bg-tint p-3">
            {car.image && <span className="relative size-20 shrink-0 overflow-hidden rounded-[12px]"><Image src={`/img/${car.image}.jpg`} alt="" fill sizes="80px" className="object-cover" /></span>}
            <span className="grid"><b className="font-semibold">{car.name}</b><span>{car.line} · air conditioning</span>
              <small className="text-small text-mute">Chosen for {guests} guest{guests > 1 ? "s" : ""}. Child seats free for ages 7 and under. <Link href="/crew" className="tap underline">See our cars</Link></small></span>
          </div>
          <label className="mt-3 flex min-h-[44px] items-center gap-3"><input type="checkbox" className="size-5 accent-ink" checked={h.x4} onChange={(e) => set({ x4: e.target.checked })} />I&apos;d like a 4×4 (on request; we confirm the price)</label>
        </section>

        <section className="rounded-[24px] bg-card p-5">
          <h2 className="text-[24px] font-medium tracking-tight">When</h2>
          <label className="mt-2 grid gap-1 sm:flex sm:items-center sm:gap-3">First day
            <input type="date" value={h.date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => set({ date: e.target.value })} className="min-h-[46px] rounded-[14px] bg-tint px-3" /></label>
          <p className="mt-2 text-mute">{p.dayCount} day{p.dayCount > 1 ? "s" : ""}{p.dayCount > 1 ? ` · ${p.dayCount - 1} night${p.dayCount > 2 ? "s" : ""}` : ""}. Up to {maxDays} days (longer: ask us).</p>
        </section>

        <section className="grid gap-3 rounded-[24px] bg-card p-5">
          <h2 className="text-[24px] font-medium tracking-tight">Your route</h2>
          <label className="grid gap-1 sm:flex sm:items-center sm:gap-3"><b className="font-semibold">Start: pickup at</b>{sel(h.start, (x) => set({ start: x }), "Where the hire starts")}</label>
          {p.rows.map((r) => {
            const day = h.d[r.index], warn = r.tooLong, near = data.stops.find((x) => x.id === r.to)?.near ?? [], adds = h.adds[r.index] ?? [], pb = !r.dayOut && passBy(r.from, r.to);
            return (
              <article key={r.index} className={`grid gap-1.5 text-[14.5px] ${warn ? "rounded-[20px] bg-[#FFF1E0] p-4 shadow-[inset_0_0_0_1.5px_#C2410C]" : "border-b border-line pb-4 pt-1"}`}>
                {r.last ? <label className="grid gap-1 sm:flex sm:items-center sm:gap-3"><b className="font-semibold">Day {r.index + 1}: end at</b>{sel(h.end, (x) => set({ end: x }), "Where the hire ends")}</label> : <>
                  <label className="grid gap-1 sm:flex sm:items-center sm:gap-3"><b className="font-semibold">Day {r.index + 1}: sleep in</b>{sel(day.out ? r.from : day.p, (x) => setDay(r.index, { p: x }), `Where you sleep after day ${r.index + 1}`, day.out)}</label>
                  <label className="flex min-h-[44px] items-center gap-3"><input type="checkbox" className="size-5 accent-ink" checked={!!day.out} onChange={(e) => setDay(r.index, { out: e.target.checked, p: e.target.checked ? r.from : day.p })} />A day out from here, back the same evening</label></>}
                <p className="flex gap-2"><Icon name="car" className="mt-0.5 shrink-0" /><span>{r.dayOut ? `A day out from ${name(r.from)}: about ${get(s, "hire.day_out_km")} km` : `${name(r.from)} to ${name(r.to)} · about ${driveTime(r.minutes)} by road · ${r.km} km`}{r.tollUsd ? ` · tolls ${formatMoney(r.tollUsd)}` : ""}</span></p>
                {pb && <p className="text-small text-mute">You pass by {pb}</p>}
                {warn && <p className="font-medium">⚠ More than {MAX_DRIVE_MINUTES / 60} hours of driving. That is too long for one safe day. <button type="button" onClick={() => split(r)} className="inline-flex min-h-[44px] items-center underline">Add a night in between</button></p>}
                {r.last && h.end === "airport" && <p className="text-mute">Drop-off at the airport for your flight.</p>}
                {near.length > 0 && <div className="grid">{near.map((id) => { const on = adds.includes(id); return (
                  <button key={id} type="button" aria-pressed={on} onClick={() => toggleAdd(r.index, id)} className="flex min-h-[44px] w-full items-center gap-2.5 text-left text-[14.5px]">
                    <span aria-hidden className={`grid size-5 shrink-0 place-items-center rounded-full text-[12px] ${on ? "bg-ink text-white" : "shadow-[inset_0_0_0_1.5px_var(--color-ink)]"}`}>{on ? "✓" : "+"}</span>
                    <span className="min-w-0 flex-1">{data.things[id]?.name}</span><b className="shrink-0 font-medium tabular-nums">+{formatMoney(experiencePrice(data.prices[id], guests))}</b></button>); })}</div>}
                {!r.last && <button type="button" onClick={() => removeDay(r.index)} aria-label={`Remove day ${r.index + 1}`} className="inline-flex min-h-[44px] w-fit items-center underline">Remove this day</button>}
              </article>
            );
          })}
          {p.dayCount < maxDays && <Button variant="outline" onClick={addDay}>+ Add a day</Button>}
          <div className="overflow-hidden rounded-[20px]"><RouteMap key={ids.join("|")} ids={ids} ariaLabel="Map of your route" /></div>
        </section>

        <section className="rounded-[24px] bg-card p-5">
          <h2 className="text-[24px] font-medium tracking-tight">Fair rules</h2>
          <ul className="mt-2 grid list-disc gap-1.5 pl-5">
            <li>A driving day is up to 10 hours, with about 6 hours of driving at most.</li>
            <li>No driving after 8 pm, except to the airport.</li>
            <li>Longer days only when safe: {formatMoney(get(s, "hire.extra_hour"))} an extra hour.</li>
            <li>{kmDay} km a day included. Extra km: {formatMoney(v.extraKmUsd * 100)} per 100 km.</li>
            <li>Expressway tolls for the planned route are included. New tolls from changes on the road go on the final bill.</li>
            <li>You book your hotels. Pick ones within about {get(s, "own_hotels.free_km")} km of each stop, with a driver room if you can. We arrange your driver-guide&apos;s room and meals.</li>
            <li>Tickets are not included. Add them with + on each day, or pay at the gate.</li>
            <li>{one ? "1 day: pay in full; free cancellation until 24 hours before." : `${get(s, "booking.deposit_percent")}% deposit; the rest when you arrive. Full refund 30 or more days before, minus payment fees. Move your dates once, free.`}</li>
          </ul>
        </section>
      </div>
      <aside aria-label="Your price" className="hidden rounded-[28px] bg-card p-5 lg:sticky lg:top-24 lg:block">{price()}</aside>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-line bg-card px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2.5 lg:hidden">
        <div className="min-w-0"><div className="text-[22px] font-medium tabular-nums">{formatMoney(p.perPerson)}<small className="text-small font-normal"> per person</small></div>
          <small className="block truncate text-small text-mute">{formatMoney(p.total)} for {guests} · {p.dayCount} day{p.dayCount > 1 ? "s" : ""}</small></div>
        <button type="button" onClick={() => setSheet(true)} className="inline-flex min-h-[54px] shrink-0 items-center rounded-full bg-lime px-6 text-[17px] font-medium">Book</button>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="Your price">{price()}</Sheet>
      <TalkSheet open={talk} onClose={() => setTalk(false)} />
    </div>
  );
}
