"use client";
import { AddPrice } from "@/components/ui/AddPrice";
import { RULES } from "@/lib/kotiya-rules";
import { useMoney } from "@/lib/pricing/useMoney";
import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { dayDrive, dayLength, driveTime, leg } from "@/lib/trips/days";
import { monthSpan, offSeasonExtra } from "@/lib/seasons";
import { dayNotes, dayTitle, thingNameKey } from "@/lib/trips/month-words";
import { useMonths } from "@/i18n/months";
import { FoldingDay } from "@/components/ui/FoldingDay";
import { Icon } from "@/components/ui/Icon";
import { useTrip, placeName, type TripCtx } from "./context";
import type { Row } from "./usePlan";

type DaysT = ReturnType<typeof useTranslations<"Trip.Days">>;
type Stop = { key: string; name: string; id?: string; place?: string; inc?: boolean; add?: boolean; when?: string };
/** What a day holds: tickets included, extras to add, or free time (the mockup's tStopsOf). */
export function stopsOf(T: Pick<TripCtx, "t" | "plan">, r: Row, td: DaysT): Stop[] {
  const X = T.t.experiences, Pl = T.t.places, L: Stop[] = [];
  const nm = (id: string) => { const k = thingNameKey(id, T.plan.mon); return k ? (td as unknown as (x: string) => string)(k) : X[id].name; }; // Minneriya in May–Jun (Dulan, 2026-12-14)
  r.included.forEach((id) => X[id] && L.push({ key: "x:" + id, name: nm(id), id, inc: true }));
  // A hidden extra is offered only when the plan already has it (a saved link); it is never offered new.
  r.addOns.forEach((id) => X[id] && (!X[id].hidden || T.plan.adds.includes(id)) && L.push({ key: "x:" + id, name: X[id].name, id, add: true }));
  // Rough time slots and their order (decisions.md 2026-12-06): our planned things and added extras by when they happen, then the other extras.
  const placed = (T as Partial<TripCtx>).order?.[r.i]?.placed ?? [], first = Number(r.dayLabel.match(/\d+/)?.[0] ?? 1), multi = (dayLength(r.dayLabel) || 1) > 1;
  const at = (id: string) => placed.findIndex((p) => p.id === id);
  for (const s of L) {
    const p = placed[at(s.id!)], x = X[s.id!], slot = p?.slot ?? x?.slot;
    if (!slot) continue;
    const w = td("slot", { slot });
    s.when = p?.next ? td("nextMorning", { slot: w }) : p && multi ? td("slotDay", { n: first + p.day, slot: w }) : w;
  }
  const rank = (s: Stop) => { const i = at(s.id!); return i >= 0 ? i : 100 + ["sunrise", "morning", "midday", "afternoon", "evening"].indexOf(X[s.id!]?.slot ?? "morning"); };
  L.sort((a, b) => rank(a) - rank(b));
  if (!L.length && Pl[r.to]?.isPage) L.push({ key: "p:" + r.to, name: td(r.from !== r.to || r.i === 0 ? "explore" : "freeTime", { place: placeName(T.t, r.to) }), place: r.to });
  return L;
}
export const placeHref = (T: Pick<TripCtx, "t">, s: { id?: string; place?: string }) => {
  if (s.place && T.t.places[s.place]?.isPage) return `/places/${s.place}`;
  const p = s.id && T.t.experiences[s.id]?.placeId;
  return p ? `/places/${p}` : null;
};
const duration = (T: Pick<TripCtx, "t">, id: string) => { const x = T.t.experiences[id], p = x?.placeId ? T.t.places[x.placeId] : null; return (p?.parentId ? p.howLong : x?.timeText) ?? ""; };

export function AddButton({ id }: { id: string }) {
  const T = useTrip(), on = T.plan.adds.includes(id), x = T.t.experiences[id];
  if (!x || !T.t.prices[id] || (x.hidden && !on)) return null; // a hidden thing can be taken out of a plan, never added new
  return (
    <button type="button" aria-pressed={on} onClick={() => T.set({ adds: on ? T.plan.adds.filter((a) => a !== id) : [...T.plan.adds, id] })}
      className={`mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-left ${on ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>
      <span aria-hidden>{on ? "✓" : "+"}</span>{x.name} <AddPrice usd={T.addPrice(id)} />
    </button>
  );
}

/** "✓ Ticket included" + Remove, or "Removed · USD 85 less" + Put back (Dulan, 2026-12-04; mockup tDropUI). Only activities with a ticket price can be removed. */
export function RemoveButton({ id, sheet = false }: { id: string; sheet?: boolean }) {
  const formatMoney = useMoney(), td = useTranslations("Trip.Days"), ts = useTranslations("Trip.Stop");
  const T = useTrip(), on = T.plan.drop.includes(id), x = T.t.experiences[id], can = !!T.t.tickets[id];
  const price = formatMoney(T.dropPrice(id)), name = x?.name ?? id;
  const btn = can && (
    <button type="button" aria-pressed={on} aria-label={on ? td("putBackLabel", { name }) : td("removeLabel", { name, price })}
      onClick={() => T.set({ drop: on ? T.plan.drop.filter((a) => a !== id) : [...T.plan.drop, id] })}
      className="ml-1 inline-flex min-h-[44px] items-center px-1 text-[14px] font-medium text-ink underline underline-offset-[3px]">
      {on ? td("putBack") : td("remove")}
    </button>
  );
  if (sheet) return <p className="mt-3 flex flex-wrap items-center gap-1 font-medium">{on ? ts("removedSheet", { price }) : <><Icon name="tick" /> {ts("ticketInc")}</>}{btn}</p>;
  return <span className="inline">{on ? td.rich("removed", { price, b: (c) => <b className="whitespace-nowrap font-medium tabular-nums">{c}</b> }) : td("ticketInc")}{btn}</span>;
}

/** "· Only Jul–Oct" when an extra does not run in every one of the trip's best months (decisions.md 2026-12-06). */
function OnlyIn({ id }: { id: string }) {
  const T = useTrip(), td = useTranslations("Trip.Days"), months = useMonths();
  const off = offSeasonExtra(T.t.experiences[id]?.months, T.plan.mon !== undefined ? [T.plan.mon] : T.t.months); // the guest's month when Kotiya sent it (Dulan, 2026-12-14)
  return off ? <b className="font-medium text-ink"> · {td("onlyIn", { months: monthSpan(off, months.short) })}</b> : null;
}

function Li({ dot, children }: { dot: React.ReactNode; children: React.ReactNode }) {
  return <li className="grid grid-cols-[28px_1fr] gap-3"><span className="grid size-7 place-items-center rounded-full bg-tint text-small font-semibold tabular-nums">{dot}</span><div className="grid gap-0.5">{children}</div></li>;
}
const nightText = (T: TripCtx, place: string, td: DaysT, tl: (l: "Simple" | "Boutique" | "Luxury") => string) => {
  if (T.plan.own) return td("ownHotel");
  const lv = T.plan.hs[place] ?? T.plan.level, h = T.t.hotels[place]?.[lv];
  return h ? td("hotelLine", { hotel: h, level: tl(lv) }) : "";
};

const outline = "inline-flex min-h-[44px] w-fit max-w-full items-center gap-2 rounded-full bg-card px-4 text-left shadow-[inset_0_0_0_1px_var(--color-sand)]";
/** "Add a night in Ella · +USD 120", or "Remove the added night" (Dulan, 2026-12-06). Only on the first day that sleeps at the stop. */
function NightButton({ r }: { r: Row }) {
  const T = useTrip(), td = useTranslations("Trip.Days"), added = T.xn[r.to] ?? 0;
  if (T.rows.findIndex((x) => x.to === r.to) !== r.i) return null;
  const setN = (n: number) => T.set({ xn: { ...T.xn, [r.to]: n } });
  return (
    <span className="flex flex-wrap gap-2">
      {added < RULES.addedPerStop.value && <button type="button" onClick={() => setN(added + 1)} className={outline}><span className="min-w-0"><span aria-hidden>+ </span>{td("addNight", { place: placeName(T.t, r.to) })} <AddPrice usd={T.nightPrice(r.to)} /></span></button>}
      {added > 0 && <button type="button" onClick={() => setN(added - 1)} className="inline-flex min-h-[44px] items-center px-1 font-medium underline underline-offset-4">{td("removeNight")}</button>}
    </span>
  );
}

/** "This day becomes about 11 h" with one-tap fixes, when the guest's changes made the day too long (decisions.md 2026-12-06). */
/** And an extra that does not fit the day's time slots (step 3): why, with the same fixes. */
function LongDay({ r }: { r: Row }) {
  const T = useTrip(), td = useTranslations("Trip.Days"), tdr = useTranslations("Drive"), l = T.long[r.i], cl = T.order[r.i]?.clashes ?? [];
  if (!l && !cl.length) return null;
  const canNight = (T.xn[r.to] ?? 0) < RULES.addedPerStop.value, first = T.rows.findIndex((x) => x.to === r.to);
  const name = (id: string) => T.t.experiences[id]?.name ?? id, b = (c: React.ReactNode) => <b className="font-semibold">{c}</b>;
  const out = [...new Set([...(l?.added ?? []), ...cl.map((c) => c.id)])];
  return (
    <div role="status" className="grid gap-2 rounded-[16px] bg-tint p-3">
      {l && <p>{td.rich("long", { time: driveTime(l.minutes, tdr), drive: driveTime(l.driving, tdr), b })}</p>}
      {cl.map((c) => <p key={c.id}>{c.why === "slot" && !c.other ? td.rich("clashFull", { name: name(c.id), b }) : td.rich("clash", { name: name(c.id), why: c.why, other: c.other ? name(c.other) : "", b })}</p>)}
      <div className="flex flex-wrap gap-2">
        {canNight && first >= 0 && <button type="button" onClick={() => T.set({ xn: { ...T.xn, [r.to]: (T.xn[r.to] ?? 0) + 1 } })} className={outline}><span className="min-w-0">{td("addNight", { place: placeName(T.t, r.to) })} <AddPrice usd={T.nightPrice(r.to)} /></span></button>}
        {out.map((id) => <button key={id} type="button" onClick={() => T.set({ adds: T.plan.adds.filter((a) => a !== id) })} className={outline}>{td("takeOut", { name: T.t.experiences[id]?.name ?? id })}</button>)}
      </div>
    </div>
  );
}

function DayRow({ r }: { r: Row }) {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const T = useTrip(), { t, plan } = T, td = useTranslations("Trip.Days"), tr = useTranslations("Trip"), tl = useTranslations("Levels"), tdr = useTranslations("Drive");
  const D = dayDrive(r.from, r.to, r.included.filter((id) => !plan.drop.includes(id)), t.legs, t.coords), L = D.leg, n = dayLength(r.dayLabel) || 1;
  const hard = r.effort === "Hard", easier = plan.mob && hard;
  const alt = easier ? (r.included.map((id) => t.experiences[id]?.easierChoice).find(Boolean) ?? td("easierDefault")) : null;
  let k = 1;
  return (
    <div id={`day-${r.i}`} className="scroll-mt-40">
      <FoldingDay number={r.stop || undefined} label={`${r.dayLabel}: ${r.placeText.replace(/ to /g, ", ")}`}
        subtitle={(L ? td(D.train ? "subTrain" : "sub", { title: dayTitle(r, plan.mon, td as unknown as (k: string) => string), km: L.km, time: driveTime(L.minutes, tdr) }) : dayTitle(r, plan.mon, td as unknown as (k: string) => string)) + (T.long[r.i] ? " · " + td("longSub", { time: driveTime(T.long[r.i].minutes, tdr) }) : "")} effort={easier ? td("easyEasier") : r.effort} open={r.i === 0}>
        <ol className="grid gap-3">
          <Li dot={k++}><b className="font-semibold">{td("start")}</b><span>{r.i === 0 ? td("pickup") : td("fromHotel", { place: placeName(t, r.from) })}</span>
            {L && <small className="text-small text-mute"><Icon name="car" size={14} className="inline align-[-2px]" /> {td(D.train ? "driveTrain" : "drive", { time: driveTime(L.minutes, tdr), km: L.km, place: placeName(t, r.to) })}{!D.train && L.passBy ? td("passBy", { place: L.passBy }) : ""}</small>}</Li>
          {stopsOf(T, r, td).map((s) => { const href = placeHref(T, s); return (
            <Li key={s.key} dot={k++}>
              {s.when && <span className="text-small font-semibold uppercase tracking-wide text-mute">{s.when}</span>}
              <b className="font-semibold">{href ? <Link href={href} className="tap underline underline-offset-4">{s.name}</Link> : s.name}</b>
              <small className="text-small text-mute">{s.id && duration(T, s.id) ? duration(T, s.id) + " · " : ""}{s.inc ? <RemoveButton id={s.id!} /> : s.add ? <>{td("notInc", { price: formatMoney(T.addPrice(s.id!)) })}<OnlyIn id={s.id!} /></> : td("guidePlans")}</small>
              {s.add && <AddButton id={s.id!} />}
              <button type="button" onClick={() => T.openStop(s.key)} className="inline-flex min-h-[44px] w-fit items-center gap-1 font-medium underline underline-offset-4">{tr("seeDetails")} <Icon name="chev" size={16} /></button>
            </Li>
          ); })}
          <Li dot={<span aria-hidden>☾</span>}><b className="font-semibold">{td.rich("night", { n, place: () => t.places[r.to]?.isPage ? <Link href={`/places/${r.to}`} className="tap underline underline-offset-4">{placeName(t, r.to)}</Link> : placeName(t, r.to) })}</b><small className="text-small text-mute">{(T.xn[r.to] && T.rows.findIndex((x) => x.to === r.to) === r.i ? td("added", { n: T.xn[r.to] }) + " · " : "") + nightText(T, r.to, td, tl)}</small><NightButton r={r} /></Li>
        </ol>
        <p>🍽 {r.i === 0 ? td("dinner") : td("breakfast")}</p>
        <LongDay r={r} />
        {dayNotes(r, plan.mon).map((k) => <p key={k} className="rounded-[16px] bg-tint p-3">{(td as unknown as (k: string) => string)(k)}</p>)}
        {alt && <p className="rounded-[16px] bg-tint p-3">{td.rich("easier", { b: (x) => <b>{x}</b>, alt })}</p>}
      </FoldingDay>
    </div>
  );
}

function Tail({ label, title, line }: { label: string; title: string; line: string }) {
  const td = useTranslations("Trip.Days");
  return <div className="grid grid-cols-[30px_1fr_auto] items-start gap-2.5 border-b border-line py-4"><span className="mt-2 size-2.5 justify-self-center rounded-full bg-ink" /><span className="grid gap-0.5"><b className="text-[17px] font-semibold">{label}</b><span>{title}</span><small className="text-small text-mute">{line}</small></span><span className="rounded-full bg-tint px-2.5 py-1 text-small">{td("easy")}</span></div>;
}

/** The drive on the last day: to the airport, or a short one to the airport hotel when flying on. */
export function homeDrive({ rows, ext, beachParts, plan, t }: Pick<ReturnType<typeof useTrip>, "rows" | "ext" | "beachParts" | "plan" | "t">) {
  const last = beachParts[beachParts.length - 1]?.[0] ?? lastStay({ rows, ext });
  return plan.fly ? { km: 15, minutes: 20 } : leg(last, "airport", t.legs, t.coords);
}

/** Where the guest sleeps before any beach nights: the last extension stay, else the trip's last stop (E2). */
export const lastStay = ({ rows, ext }: Pick<ReturnType<typeof useTrip>, "rows" | "ext">) => ext[ext.length - 1]?.stop ?? rows[rows.length - 1]?.to ?? "airport";

/** Days 1–3 open to read; "See N more days" shows the rest. Beach nights, the airport night and the flight home come last. */
export function DayList() {
  const T = useTrip(), { rows, ext, nights, beach, beachParts, east, plan, departure, t } = T;
  const [all, setAll] = useState(false), td = useTranslations("Trip.Days"), tdr = useTranslations("Drive");
  const show = 3, more = rows.length > show && !all;
  const shown = rows.slice(0, show).reduce((a, r) => a + (dayLength(r.dayLabel) || 1), 0), left = nights + 1 - shown;
  const last = lastStay(T), onward = plan.fly, home = homeDrive(T);
  return (
    <div className="rounded-[24px] bg-card px-5 py-1">
      {(more ? rows.slice(0, show) : rows).map((r) => <DayRow key={r.i + r.dayLabel} r={r} />)}
      {!more && <>
        {/* Extensions after the trip (E2): each stay, before any beach nights */}
        {ext.map((x, i) => {
          const range = `${x.first}${x.nights > 1 ? "–" + (x.first + x.nights - 1) : ""}`, from = placeName(t, i ? ext[i - 1].stop : rows[rows.length - 1]?.to ?? "airport");
          return <Tail key={x.stop} label={td("extLabel", { range })} title={td("extTitle", { kind: x.kind, place: placeName(t, x.stop), n: x.nights })}
            line={td("withBreakfast", { text: x.thing && t.experiences[x.thing] ? td("extWith", { from, thing: t.experiences[x.thing].name }) : td("extFrom", { from }) })} />;
        })}
        {/* Extra beach nights: at most 6 in one beach hotel, then a second beach (Dulan, 2026-12-11) */}
        {beachParts.map(([place, n], i) => {
          const first = nights - beach + 1 + beachParts.slice(0, i).reduce((a, x) => a + x[1], 0), range = `${first}${n > 1 ? "–" + (first + n - 1) : ""}`;
          return <Tail key={place} label={td(i ? "beachLabel2" : "beachLabel", { range })} title={beachParts.length > 1 ? td("beachStay", { n, place: placeName(t, place) }) : td("beachTitle", { n })}
            line={td("withBreakfast", { text: i ? td("beachMove", { from: placeName(t, beachParts[i - 1][0]) }) : beachParts.length > 1 ? td("beachFirst") : east ? td("east") : td("south") })} />;
        })}
        {onward && <Tail label={td("airportLabel", { n: nights })} title={td("airportTitle")} line={td("airportLine", { from: beach ? td("theBeach") : placeName(t, last) })} />}
        <Tail label={td("lastLabel", { n: nights + 1, what: onward ? td("flyOn") : td("flyHome") })} title={onward ? td("onward") : departure?.title ?? td("toAirport")}
          line={td("withBreakfast", { text: home ? td("drive", { time: driveTime(home.minutes, tdr), km: home.km }) : td("shortDrive") })} />
      </>}
      {more && <div className="py-4"><button type="button" onClick={() => setAll(true)} className="min-h-[54px] w-full rounded-full text-[17px] font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">{td("seeMore", { n: left })}</button></div>}
      <p className="pb-4 text-small text-mute">{td("sample")}</p>
    </div>
  );
}
