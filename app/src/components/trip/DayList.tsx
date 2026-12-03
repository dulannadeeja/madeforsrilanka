"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import Link from "next/link";
import { useState } from "react";

import { dayLength, driveTime, leg } from "@/lib/trips/days";
import { FoldingDay } from "@/components/ui/FoldingDay";
import { Icon } from "@/components/ui/Icon";
import { useTrip, placeName, type TripCtx } from "./context";
import type { Row } from "./usePlan";

type Stop = { key: string; name: string; id?: string; place?: string; inc?: boolean; add?: boolean };
/** What a day holds: tickets included, extras to add, or free time (the mockup's tStopsOf). */
export function stopsOf(T: Pick<TripCtx, "t">, r: Row): Stop[] {
  const X = T.t.experiences, Pl = T.t.places, L: Stop[] = [];
  r.included.forEach((id) => X[id] && L.push({ key: "x:" + id, name: X[id].name, id, inc: true }));
  r.addOns.forEach((id) => X[id] && L.push({ key: "x:" + id, name: X[id].name, id, add: true }));
  if (!L.length && Pl[r.to]?.isPage) L.push({ key: "p:" + r.to, name: (r.from !== r.to || r.i === 0 ? "Explore " : "Free time in ") + placeName(T.t, r.to), place: r.to });
  return L;
}
export const placeHref = (T: Pick<TripCtx, "t">, s: { id?: string; place?: string }) => {
  if (s.place && T.t.places[s.place]?.isPage) return `/places/${s.place}`;
  const p = s.id && T.t.experiences[s.id]?.placeId;
  return p ? `/places/${p}` : null;
};
const duration = (T: Pick<TripCtx, "t">, id: string) => { const x = T.t.experiences[id], p = x?.placeId ? T.t.places[x.placeId] : null; return (p?.parentId ? p.howLong : x?.timeText) ?? ""; };

export function AddButton({ id }: { id: string }) {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const T = useTrip(), on = T.plan.adds.includes(id), x = T.t.experiences[id];
  if (!x || !T.t.prices[id]) return null;
  return (
    <button type="button" aria-pressed={on} onClick={() => T.set({ adds: on ? T.plan.adds.filter((a) => a !== id) : [...T.plan.adds, id] })}
      className={`mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-left ${on ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>
      <span aria-hidden>{on ? "✓" : "+"}</span>{x.name} <b className="tabular-nums">+{formatMoney(T.addPrice(id))}</b>
    </button>
  );
}

function Li({ dot, children }: { dot: React.ReactNode; children: React.ReactNode }) {
  return <li className="grid grid-cols-[28px_1fr] gap-3"><span className="grid size-7 place-items-center rounded-full bg-tint text-small font-semibold tabular-nums">{dot}</span><div className="grid gap-0.5">{children}</div></li>;
}
const nightText = (T: TripCtx, place: string) => {
  if (T.plan.own) return "Your own hotel";
  const lv = T.plan.hs[place] ?? T.plan.level, h = T.t.hotels[place]?.[lv];
  return h ? `${h}, or similar · ${lv}` : "";
};

function DayRow({ r }: { r: Row }) {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const T = useTrip(), { t, plan } = T;
  const L = r.from !== r.to ? leg(r.from, r.to, t.legs, t.coords) : null, n = dayLength(r.dayLabel) || 1;
  const hard = r.effort === "Hard", easier = plan.mob && hard;
  const alt = easier ? (r.included.map((id) => t.experiences[id]?.easierChoice).find(Boolean) ?? "a gentle morning nearby, chosen with your driver-guide") : null;
  let k = 1;
  return (
    <div id={`day-${r.i}`} className="scroll-mt-40">
      <FoldingDay number={r.stop || undefined} label={`${r.dayLabel}: ${r.placeText.replace(/ to /g, ", ")}`}
        subtitle={`${r.title}${L ? ` · ${L.km} km · about ${driveTime(L.minutes)} by road` : ""}`} effort={easier ? "Easy · easier choice" : r.effort} open={r.i === 0}>
        <ol className="grid gap-3">
          <Li dot={k++}><b className="font-semibold">Start:</b><span>{r.i === 0 ? "Airport pickup when you land" : `From your hotel in ${placeName(t, r.from)}`}</span>
            {L && <small className="text-small text-mute"><Icon name="car" size={14} className="inline align-[-2px]" /> About {driveTime(L.minutes)} by road · {L.km} km{L.passBy ? ` · you pass by ${L.passBy}` : ""}</small>}</Li>
          {stopsOf(T, r).map((s) => { const href = placeHref(T, s); return (
            <Li key={s.key} dot={k++}>
              <b className="font-semibold">{href ? <Link href={href} className="tap underline underline-offset-4">{s.name}</Link> : s.name}</b>
              <small className="text-small text-mute">{s.id && duration(T, s.id) ? duration(T, s.id) + " · " : ""}{s.inc ? "✓ Ticket included" : s.add ? `Not included · add it for ${formatMoney(T.addPrice(s.id!))}` : "Your driver-guide plans it with you"}</small>
              {s.add && <AddButton id={s.id!} />}
              <button type="button" onClick={() => T.openStop(s.key)} className="inline-flex min-h-[44px] w-fit items-center gap-1 font-medium underline underline-offset-4">See details <Icon name="chev" size={16} /></button>
            </Li>
          ); })}
          <Li dot={<span aria-hidden>☾</span>}><b className="font-semibold">{n > 1 ? `${n} nights` : "Night"} in {t.places[r.to]?.isPage ? <Link href={`/places/${r.to}`} className="tap underline underline-offset-4">{placeName(t, r.to)}</Link> : placeName(t, r.to)}</b><small className="text-small text-mute">{nightText(T, r.to)}</small></Li>
        </ol>
        <p>🍽 {r.i === 0 ? "Dinner on your own tonight" : "Breakfast included" + (r.included.includes("cook") ? " · village lunch included" : "")}</p>
        {alt && <p className="rounded-[16px] bg-tint p-3"><b>Easier choice for you:</b> {alt}.</p>}
      </FoldingDay>
    </div>
  );
}

function Tail({ label, title, line }: { label: string; title: string; line: string }) {
  return <div className="grid grid-cols-[30px_1fr_auto] items-start gap-2.5 border-b border-line py-4"><span className="mt-2 size-2.5 justify-self-center rounded-full bg-ink" /><span className="grid gap-0.5"><b className="text-[17px] font-semibold">{label}</b><span>{title}</span><small className="text-small text-mute">{line}</small></span><span className="rounded-full bg-tint px-2.5 py-1 text-small">Easy</span></div>;
}

/** Days 1–3 open to read; "See N more days" shows the rest. Beach nights, the airport night and the flight home come last. */
export function DayList() {
  const T = useTrip(), { rows, nights, beach, east, plan, departure, t } = T;
  const [all, setAll] = useState(false);
  const show = 3, more = rows.length > show && !all;
  const shown = rows.slice(0, show).reduce((a, r) => a + (dayLength(r.dayLabel) || 1), 0), left = nights + 1 - shown;
  const last = rows[rows.length - 1]?.to ?? "airport", onward = plan.fly;
  const home = onward ? { km: 15, minutes: 20 } : leg(beach ? (east ? "trinco" : "mirissa") : last, "airport", t.legs, t.coords);
  return (
    <div className="rounded-[24px] bg-card px-5 py-1">
      {(more ? rows.slice(0, show) : rows).map((r) => <DayRow key={r.i + r.dayLabel} r={r} />)}
      {!more && <>
        {beach > 0 && <Tail label={`Day ${nights - beach + 1}${beach > 1 ? "–" + nights : ""} · Beach at the end`} title={`${beach} extra nights by the sea`} line={`${east ? "On the dry east coast" : "In the south, near Mirissa or Galle"} · Breakfast included`} />}
        {onward && <Tail label={`Night ${nights} · Negombo, near the airport`} title="Your last night by the airport" line={`Same price. This night moves from ${beach ? "the beach" : placeName(t, last)} to a hotel 15 minutes from the airport.`} />}
        <Tail label={`Day ${nights + 1} · ${onward ? "Fly on" : "Fly home"}`} title={onward ? "Short drive to the airport for your onward flight" : departure?.title ?? "Drive to the airport for your flight"}
          line={`${home ? `About ${driveTime(home.minutes)} by road · ${home.km} km` : "Short drive"} · Breakfast included`} />
      </>}
      {more && <div className="py-4"><button type="button" onClick={() => setAll(true)} className="min-h-[54px] w-full rounded-full text-[17px] font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">See {left} more day{left > 1 ? "s" : ""}</button></div>}
      <p className="pb-4 text-small text-mute">Sample day plan. We fit it around you.</p>
    </div>
  );
}
