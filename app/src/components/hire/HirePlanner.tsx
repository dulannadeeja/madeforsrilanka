"use client";
import { AddPrice } from "@/components/ui/AddPrice";
import { useMoney } from "@/lib/pricing/useMoney";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { costModelOn, driverStayRate, depositUsd, experiencePrice, get, hireDayRate, leg, MAX_DRIVE_MINUTES, priceHire, vehicleFor, type HirePlan, type HireRow, type LegTable } from "@/lib/pricing";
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
  const t = useTranslations("Hire"), tdr = useTranslations("Drive");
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
  // Cost model on: no km included; every km + a safety % (decisions.md 2026-12-04).
  const costOn = costModelOn(s), dayRate = hireDayRate(v, s), safety = get(s, "cost.km.safety_percent");
  const rounded = p.lines[0].amount - dayRate * p.dayCount;
  const label: Record<string, [string, string]> = {
    dayRate: [t("lines.dayRate", { car: car.name, n: p.dayCount }), ((x: string) => (rounded ? t("lines.rounded", { text: x }) : x))(costOn ? t("lines.dayRateCostNote", { price: formatMoney(dayRate) }) : t("lines.dayRateNote", { price: formatMoney(dayRate), km: kmDay }))],
    extraKm: costOn ? [t("lines.km"), t("lines.kmNote", { km: p.km, pct: safety })] : [t("lines.extraKm"), p.extraKm ? t("lines.extraKmNote", { over: p.extraKm, incl: kmDay * p.dayCount, price: formatMoney(v.extraKmUsd * 100) }) : t("lines.withinKm", { km: p.km, incl: kmDay * p.dayCount })],
    tolls: [t("lines.tolls"), p.lines.find((l) => l.key === "tolls")!.amount ? t("lines.tollsRoute") : t("lines.tollsNone")],
    driverStay: [t("lines.stay"), p.dayCount > 1 ? t("lines.stayNote", { n: p.dayCount - 1, price: formatMoney(driverStayRate(s)) }) : t("lines.noNights")],
    addOns: [t("lines.addOns"), Object.values(h.adds).flat().map((x) => data.things[x]?.name).filter(Boolean).join(", ")],
  };
  const pay = one ? p.total : depositUsd(p.total, s);
  const bookHref = `/book?${new URLSearchParams({ hire: h.d.map((d) => d.p + (d.out ? "*" : "")).join(","), start: h.start, end: h.end, adults: String(h.adults), kids: String(h.kids), ...(h.date ? { from: h.date } : {}), ...(h.x4 ? { x4: "1" } : {}) })}`;
  const sel = (value: string, onChange: (v: string) => void, l: string, disabled?: boolean) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={l} disabled={disabled} className="min-h-[46px] w-full rounded-[14px] bg-tint px-3 disabled:opacity-60 sm:w-auto">
      {data.stops.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
    </select>);
  const price = (sheet = false) => (
    <div>
      {!sheet && <h2 className="text-[24px] font-medium tracking-tight">{t("yourPrice")}</h2>}
      <dl className="mt-2">{p.lines.map((l) => (
        <div key={l.key} className="flex items-start justify-between gap-3 border-b border-line py-3"><dt><span className="block">{label[l.key][0]}</span><small className="text-small text-mute">{label[l.key][1]}</small></dt><dd className="shrink-0 tabular-nums">{formatMoney(l.amount)}</dd></div>))}
      </dl>
      <div className="mt-3 flex items-center justify-between rounded-[16px] bg-lime px-4 py-3 text-[22px] font-medium"><span>{t("total")}</span><span className="tabular-nums" data-total>{formatMoney(p.total)}</span></div>
      <p className="mt-2 text-small text-mute">{t("perPerson", { price: formatMoney(p.perPerson) })}</p>
      <div className="mt-3 grid gap-2">
        <ButtonLink href={bookHref} large full chevron>{one ? t("bookPay") : t("bookDeposit", { n: get(s, "booking.deposit_percent") })}</ButtonLink>
        <small className="text-center text-small text-mute">{one ? t("payNow", { price: formatMoney(pay) }) : t("depositNow", { price: formatMoney(pay) })}</small>
        <Button variant="outline" large full onClick={() => setTalk(true)}>{t("whatsapp")}</Button>
      </div>
      <p className="mt-3 text-center"><Link href="/plan" className="inline-flex min-h-[44px] items-center underline">{t("planned")}</Link></p>
    </div>);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
      <div className="grid gap-6">
        <section className="rounded-[24px] bg-card p-5">
          <h2 className="text-[24px] font-medium tracking-tight">{t("group")}</h2>
          <Stepper label={t("adults")} unit={t("adultUnit")} value={h.adults} min={1} max={MAX_GUESTS - h.kids} onChange={(x) => set({ adults: x })} />
          <Stepper label={t("children")} hint="0–17" unit={t("childUnit")} value={h.kids} min={0} max={MAX_GUESTS - h.adults} onChange={(x) => set({ kids: x })} />
          <div className="mt-2 flex items-center gap-3 rounded-[16px] bg-tint p-3">
            {car.image && <span className="relative size-20 shrink-0 overflow-hidden rounded-[12px]"><Image src={`/img/${car.image}.jpg`} alt="" fill sizes="80px" className="object-cover" /></span>}
            <span className="grid"><b className="font-semibold">{car.name}</b><span>{t("carLine", { line: car.line ?? "" })}</span>
              <small className="text-small text-mute">{t("chosenFor", { n: guests })} <Link href="/crew" className="tap underline">{t("seeCars")}</Link></small></span>
          </div>
          <label className="mt-3 flex min-h-[44px] items-center gap-3"><input type="checkbox" className="size-5 accent-ink" checked={h.x4} onChange={(e) => set({ x4: e.target.checked })} />{t("x4")}</label>
        </section>

        <section className="rounded-[24px] bg-card p-5">
          <h2 className="text-[24px] font-medium tracking-tight">{t("when")}</h2>
          <label className="mt-2 grid gap-1 sm:flex sm:items-center sm:gap-3">{t("firstDay")}
            <input type="date" value={h.date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => set({ date: e.target.value })} className="min-h-[46px] rounded-[14px] bg-tint px-3" /></label>
          <p className="mt-2 text-mute">{t("upTo", { text: p.dayCount > 1 ? t("daysNights", { days: p.dayCount, nights: p.dayCount - 1 }) : t("days", { days: p.dayCount }), max: maxDays })}</p>
        </section>

        <section className="grid gap-3 rounded-[24px] bg-card p-5">
          <h2 className="text-[24px] font-medium tracking-tight">{t("route")}</h2>
          <label className="grid gap-1 sm:flex sm:items-center sm:gap-3"><b className="font-semibold">{t("start")}</b>{sel(h.start, (x) => set({ start: x }), t("startLabel"))}</label>
          {p.rows.map((r) => {
            const day = h.d[r.index], warn = r.tooLong, near = data.stops.find((x) => x.id === r.to)?.near ?? [], adds = h.adds[r.index] ?? [], pb = !r.dayOut && passBy(r.from, r.to);
            return (
              <article key={r.index} className={`grid gap-1.5 text-[14.5px] ${warn ? "rounded-[20px] bg-[#FFF1E0] p-4 shadow-[inset_0_0_0_1.5px_#C2410C]" : "border-b border-line pb-4 pt-1"}`}>
                {r.last ? <label className="grid gap-1 sm:flex sm:items-center sm:gap-3"><b className="font-semibold">{t("endAt", { n: r.index + 1 })}</b>{sel(h.end, (x) => set({ end: x }), t("endLabel"))}</label> : <>
                  <label className="grid gap-1 sm:flex sm:items-center sm:gap-3"><b className="font-semibold">{t("sleepIn", { n: r.index + 1 })}</b>{sel(day.out ? r.from : day.p, (x) => setDay(r.index, { p: x }), t("sleepLabel", { n: r.index + 1 }), day.out)}</label>
                  <label className="flex min-h-[44px] items-center gap-3"><input type="checkbox" className="size-5 accent-ink" checked={!!day.out} onChange={(e) => setDay(r.index, { out: e.target.checked, p: e.target.checked ? r.from : day.p })} />{t("dayOut")}</label></>}
                <p className="flex gap-2"><Icon name="car" className="mt-0.5 shrink-0" /><span>{r.dayOut ? t("dayOutLine", { place: name(r.from), km: get(s, "hire.day_out_km") }) : t("legLine", { from: name(r.from), to: name(r.to), time: driveTime(r.minutes, tdr), km: r.km })}{r.tollUsd ? t("tollLine", { price: formatMoney(r.tollUsd) }) : ""}</span></p>
                {pb && <p className="text-small text-mute">{t("passBy", { place: pb })}</p>}
                {warn && <p className="font-medium">{t("tooLong", { h: MAX_DRIVE_MINUTES / 60 })} <button type="button" onClick={() => split(r)} className="inline-flex min-h-[44px] items-center underline">{t("split")}</button></p>}
                {r.last && h.end === "airport" && <p className="text-mute">{t("dropoff")}</p>}
                {near.length > 0 && <div className="grid">{near.map((id) => { const on = adds.includes(id); return (
                  <button key={id} type="button" aria-pressed={on} onClick={() => toggleAdd(r.index, id)} className="flex min-h-[44px] w-full items-center gap-2.5 text-left text-[14.5px]">
                    <span aria-hidden className={`grid size-5 shrink-0 place-items-center rounded-full text-[12px] ${on ? "bg-ink text-white" : "shadow-[inset_0_0_0_1.5px_var(--color-ink)]"}`}>{on ? "✓" : "+"}</span>
                    <span className="min-w-0 flex-1">{data.things[id]?.name}</span><span className="shrink-0 font-medium"><AddPrice usd={experiencePrice(data.prices[id], guests)} /></span></button>); })}</div>}
                {!r.last && <button type="button" onClick={() => removeDay(r.index)} aria-label={t("removeLabel", { n: r.index + 1 })} className="inline-flex min-h-[44px] w-fit items-center underline">{t("remove")}</button>}
              </article>
            );
          })}
          {p.dayCount < maxDays && <Button variant="outline" onClick={addDay}>{t("addDay")}</Button>}
          <div className="overflow-hidden rounded-[20px]"><RouteMap key={ids.join("|")} ids={ids} ariaLabel={t("mapLabel")} /></div>
        </section>

        <section className="rounded-[24px] bg-card p-5">
          <h2 className="text-[24px] font-medium tracking-tight">{t("rules.title")}</h2>
          <ul className="mt-2 grid list-disc gap-1.5 pl-5">
            <li>{t("rules.r1")}</li>
            <li>{t("rules.r2")}</li>
            <li>{t("rules.r3", { price: formatMoney(get(s, "hire.extra_hour")) })}</li>
            <li>{costOn ? t("rules.r4cost", { pct: safety }) : t("rules.r4", { km: kmDay, price: formatMoney(v.extraKmUsd * 100) })}</li>
            <li>{t("rules.r5")}</li>
            <li>{t("rules.r6", { km: get(s, "own_hotels.free_km") })}</li>
            <li>{t("rules.r7")}</li>
            <li>{one ? t("rules.oneDay") : t("rules.deposit", { n: get(s, "booking.deposit_percent") })}</li>
          </ul>
        </section>
      </div>
      <aside aria-label={t("yourPrice")} className="hidden rounded-[28px] bg-card p-5 lg:sticky lg:top-24 lg:block">{price()}</aside>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-line bg-card px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2.5 lg:hidden">
        <div className="min-w-0"><div className="text-[22px] font-medium tabular-nums">{formatMoney(p.perPerson)}<small className="text-small font-normal">{t("perPersonShort")}</small></div>
          <small className="block truncate text-small text-mute">{t("barLine", { price: formatMoney(p.total), guests, days: p.dayCount })}</small></div>
        <button type="button" onClick={() => setSheet(true)} className="inline-flex min-h-[54px] shrink-0 items-center rounded-full bg-lime px-6 text-[17px] font-medium">{t("book")}</button>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} title={t("yourPrice")}>{price(true)}</Sheet>
      <TalkSheet open={talk} onClose={() => setTalk(false)} />
    </div>
  );
}
