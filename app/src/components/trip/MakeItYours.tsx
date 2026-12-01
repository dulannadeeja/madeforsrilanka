"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { depositUsd, formatMoney, get, type TripLine } from "@/lib/pricing";
import { Stepper } from "@/components/ui/Stepper";
import { ChipGroup } from "@/components/ui/Chip";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TalkSheet } from "@/components/site/TalkToUs";
import { useTrip } from "./context";
import { LEVELS, type Style } from "./usePlan";

const LEVEL_NOTE = { Simple: "Clean 3-star hotels, a pool where possible.", Boutique: "Small hotels with character, most with a pool.", Luxury: "The best hotel at each stop." };
export const vehicleText = (h: number) => h <= 2 ? "Car with air conditioning · up to 3 guests and 2 big bags" : h <= 6 ? "Van · 6 seats and room for your bags" : "Large van · 10 seats and room for your bags";

/** One line of the price, in plain words (the mockup's price() labels). */
export function lineText(l: TripLine, o: { heads: number; up: boolean; level: string; changed: number; kids: number; stayRate: number }): [string, string] {
  switch (l.key) {
    case "car": return ["Car, driver-guide and every km", o.heads <= 2 ? (o.up ? "4×4 upgrade" : o.heads === 1 ? "Car, just for you" : "Car, picked for 2") : vehicleText(o.heads)];
    case "hotels": return ["Hotels", `${o.level}${o.changed ? ` + ${o.changed} changed` : ""} · ${l.nights} nights · ${l.rooms} room${l.rooms === 1 ? "" : "s"}`];
    case "driverStay": return ["Driver-guide's stay", `${l.nights} nights · ${formatMoney(o.stayRate)} a night · sample`];
    case "tickets": return ["Tickets and site guides", o.kids ? "under 2 free · ages 2–11 half price · 12+ adult price" : "for the places marked included"];
    case "ayurveda": return ["Ayurveda, 3 days", "sample · partner to confirm"];
    case "treatment": return [l.label ?? "Treatments", "sample · partner to confirm"];
    case "honeymoon": return ["Honeymoon surprise", "cake and room flowers"];
    case "addOns": return ["Things to do on your days", (l.names ?? []).join(", ")];
  }
}

export function PriceLines() {
  const { price, heads, plan, t } = useTrip();
  const o = { heads, up: plan.up, level: plan.level, changed: Object.keys(plan.hs).length, kids: plan.kids.length, stayRate: get(t.settings, "driver.stay_per_night") };
  return (
    <div>
      <dl className="grid">
        {price.lines.map((l) => { const [a, b] = lineText(l, o); return (
          <div key={l.key} className="flex items-start justify-between gap-3 border-b border-line py-3"><dt><span className="block">{a}</span><small className="text-small text-mute">{b}</small></dt><dd className="shrink-0 tabular-nums">{formatMoney(l.amount)}</dd></div>
        ); })}
      </dl>
      <div className="mt-3 flex items-center justify-between rounded-[16px] bg-lime px-4 py-3 text-[22px] font-medium"><span>Total</span><span className="tabular-nums" data-total>{formatMoney(price.total)}</span></div>
      <p className="mt-2 text-small text-mute">about {formatMoney(price.perPerson)} per person · sample numbers</p>
    </div>
  );
}

const Fld = ({ children }: { children: React.ReactNode }) => <div className="grid gap-2 border-b border-line py-4 last:border-0">{children}</div>;
const Lb = ({ children }: { children: React.ReactNode }) => <span className="text-small font-semibold text-mute">{children}</span>;
const Note = ({ children }: { children: React.ReactNode }) => <p className="text-small text-mute">{children}</p>;
function Check({ checked, onChange, disabled, children }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; children: React.ReactNode }) {
  return <label className="flex min-h-[44px] cursor-pointer items-center gap-3"><input type="checkbox" className="size-5 shrink-0 accent-ink" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /><span>{children}</span></label>;
}

/** "Make it yours": who's coming, hotels, nights, extras, the price and the buttons. */
export function MakeItYours({ inSheet }: { inSheet?: boolean }) {
  const T = useTrip(), { plan: P, set, t, price, heads, rooms, nights, maxShort, changes, beachExtra, east } = T;
  const [talk, setTalk] = useState(false);
  const setStyle = (s: Style) => set(s === "Solo" ? { style: s, adults: 1, kids: [], rooms: null } : s === "Couple" || s === "Honeymoon" ? { style: s, adults: Math.max(2, P.adults) } : { style: s });
  const setNd = (nd: number) => set({ nd: Math.max(-maxShort, Math.min(14, nd)) });
  const ayu = get(t.settings, "extra.ayurveda_per_person_day") * 3 * P.adults;
  return (
    <div>
      {!inSheet && <h2 className="text-[26px] font-medium tracking-tight">Make it yours</h2>}
      <Fld>
        <Lb>Who&apos;s coming</Lb>
        <Stepper label="Adults" unit="adult" value={P.adults} min={1} max={12} onChange={(v) => set({ adults: v, style: v === 1 ? "Solo" : P.style === "Solo" ? "Couple" : v > 2 && P.style === "Couple" ? "Family" : P.style })} />
        <Stepper label="Children" hint="0–17" unit="child" value={P.kids.length} min={0} max={8} onChange={(v) => set({ kids: v > P.kids.length ? [...P.kids, ...Array(v - P.kids.length).fill(8)] : P.kids.slice(0, v) })} />
        {P.kids.map((a, i) => (
          <label key={i} className="flex min-h-[44px] items-center justify-between gap-3">Child {i + 1}, age
            <select value={a} onChange={(e) => set({ kids: P.kids.map((x, j) => (j === i ? +e.target.value : x)) })} className="min-h-[44px] rounded-full bg-tint px-4" aria-label={`Age of child ${i + 1}`}>
              {Array.from({ length: 18 }, (_, y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
        ))}
        <Stepper label="Rooms" unit="room" value={rooms} min={Math.ceil(P.adults / 2)} max={heads} onChange={(v) => set({ rooms: v })} />
        <Note><Icon name="car" size={16} className="inline align-[-3px]" /> {vehicleText(heads)}. <Link href="/crew" className="tap underline">See our cars</Link>{P.kids.length ? " Children pay only their hotel share and tickets. Child seats are free for ages 7 and under." : ""}</Note>
      </Fld>
      <Fld>
        <ChipGroup<Style> label="Who is it for" value={P.style} onChange={setStyle} options={(["Couple", "Family", "Honeymoon", "Friends", "Solo"] as Style[]).map((v) => ({ value: v, label: v }))} />
        <Note>{P.style === "Honeymoon" ? `Adds cake and flowers in your room, ${formatMoney(get(t.settings, "extra.honeymoon_surprise"))}.` : P.style === "Solo" ? "Sets the trip for 1 person. The price above is just for you." : "Tells your driver-guide who is coming. Only the number of people changes the price."}</Note>
      </Fld>
      <Fld>
        <ChipGroup label="Hotels" value={P.own ? "own" : "we"} onChange={(v) => set({ own: v === "own" })} options={[{ value: "we", label: "We book them" }, { value: "own", label: "I'll book my own" }]} />
        {P.own ? <Note>You book the hotels. We add the driver-guide&apos;s stay: {formatMoney(get(t.settings, "driver.stay_per_night"))} a night (sample).</Note> : <>
          <ChipGroup label="Hotel level" value={P.level} onChange={(v) => set({ level: v, hs: {} })} options={LEVELS.map((v) => ({ value: v, label: v }))} />
          <Note>{LEVEL_NOTE[P.level]}</Note></>}
      </Fld>
      <Fld>
        <Stepper label="Nights" unit="night" hint={P.nd < 0 ? `(${-P.nd} fewer)` : P.nd > 0 ? `(+${P.nd} by the sea)` : undefined} value={nights} min={t.nights - maxShort} max={t.nights + 14} onChange={(v) => setNd(v - t.nights)} />
        {changes.length > 0 && <Note>Shorter: {changes.map((c) => `${c.place} ${c.from} → ${c.to} nights`).join(", ")}. The key sights stay.</Note>}
        <Check checked={P.nd > 0} onChange={(v) => setNd(v ? 2 : 0)}>Add beach nights at the end, + {formatMoney(beachExtra)} for 2 nights</Check>
        <div role="group" aria-label="How many beach nights" className="flex flex-wrap gap-2">
          {[2, 4, 7].map((n) => <button key={n} type="button" aria-pressed={P.nd === n} onClick={() => setNd(n)} className={`min-h-[44px] rounded-full px-4 ${P.nd === n ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>{n} nights</button>)}
        </div>
        <Note>{east ? "On the east coast, dry from June to September." : "In the south, near Mirissa or Galle."}</Note>
      </Fld>
      <Fld>
        <Check checked={P.mob} onChange={(v) => set({ mob: v })}>Easy walking only: no climbs or long stairs</Check>
        {P.mob && <Note>Hard days now show an easier choice. Tell us about any other needs when you book.</Note>}
      </Fld>
      <Fld>
        <Check checked={P.fly} onChange={(v) => set({ fly: v })}>Flying on to another country? We end near the airport.</Check>
        <Note>{P.fly ? "Your last night is in Negombo, 15 minutes from the airport. Same price." : "Your last night moves to a hotel by the airport, so you catch your flight easily."}</Note>
      </Fld>
      <Fld>
        <Check checked={P.ayx || !!t.treatment} disabled={!!t.treatment} onChange={(v) => set({ ayx: v })}>{t.treatment ? "Ayurveda treatments are part of this trip" : `Add 3 Ayurveda days, + ${formatMoney(ayu)}`}</Check>
        {P.ayx && !t.treatment && <Note>Three treatment mornings with an Ayurveda doctor, fitted into your trip. Partner to confirm.</Note>}
      </Fld>
      <Fld>
        <ChipGroup label="Your driver-guide speaks" value={P.lang} onChange={(v) => set({ lang: v })} options={[{ value: "English", label: "English" }, { value: "German", label: "German" }]} />
        <Note>{P.lang === "German" ? "German-speaking driver-guides are few. We confirm one before you pay." : "Every driver-guide speaks good English."}</Note>
      </Fld>
      {heads <= 2 && <Fld>
        <Lb>Upgrade your ride</Lb>
        <button type="button" aria-pressed={P.up} onClick={() => set({ up: !P.up })} className={`grid w-[150px] gap-1 rounded-[16px] p-2 text-left ${P.up ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>
          <span className="relative block aspect-[4/3] overflow-hidden rounded-[12px]"><Image src="/img/suv.jpg" alt="" fill sizes="150px" className="object-cover" /></span>
          <b className="font-semibold">Luxury 4×4</b><small className="text-small text-mute">+ {formatMoney(get(t.settings, "car.upgrade_4x4"))}{P.up ? " · added" : ""}</small>
        </button>
      </Fld>}
      <div className="pt-2"><PriceLines /></div>
      <p className="mt-3 flex gap-2 text-small"><Icon name="tick" size={16} className="mt-0.5 shrink-0" /><span><b>Booking here?</b> A village cooking lunch is free. Same price as other sites.</span></p>
      <div className="mt-3 grid gap-2">
        <ButtonLink href={`/book?trip=${t.slug}`} large full chevron>Book with a {get(t.settings, "booking.deposit_percent")}% deposit</ButtonLink>
        <small className="text-center text-small text-mute">Deposit today: {formatMoney(depositUsd(price.total, t.settings))}. The rest when you arrive.</small>
        <Button variant="outline" large full onClick={() => window.print()}>Download as PDF</Button>
        <Button variant="outline" large full onClick={() => setTalk(true)}>Ask us on WhatsApp</Button>
      </div>
      <p className="mt-3 flex items-center justify-center gap-1 text-small"><Icon name="tick" size={16} /><Link href="/safety" className="inline-flex min-h-[44px] items-center underline">Safety and what if: our rules</Link></p>
      <TalkSheet open={talk} onClose={() => setTalk(false)} />
    </div>
  );
}
