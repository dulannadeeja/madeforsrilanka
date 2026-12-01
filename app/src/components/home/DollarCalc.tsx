"use client";
import { useState } from "react";
import { priceTrip, type HotelLevel, type PriceSettings } from "@/lib/pricing";
import { formatMoney } from "@/lib/pricing/currency";
import { ChipGroup } from "@/components/ui/Chip";

const LABEL: Record<string, string> = { car: "Car, driver-guide and every km", hotels: "Hotels", tickets: "Tickets and site guides" };
/** "Where every dollar goes": First Love, 7 nights, live from the price engine. */
export function DollarCalc({ settings }: { settings: PriceSettings }) {
  const [people, setPeople] = useState("2");
  const [level, setLevel] = useState<HotelLevel>("Simple");
  const p = priceTrip({ adults: Number(people), level }, 7, settings);
  const sum = p.lines.reduce((a, l) => a + l.amount, 0);
  return (
    <div className="grid gap-4 rounded-[28px] bg-card p-5 md:grid-cols-[1fr_1.2fr]">
      <div className="grid content-start gap-3">
        <span className="text-small font-semibold">How many people</span>
        <ChipGroup label="How many people" value={people} onChange={setPeople} options={[{ value: "1", label: "Just me" }, { value: "2", label: "2" }, { value: "3", label: "3" }, { value: "4", label: "4" }]} />
        <span className="text-small font-semibold">Hotels</span>
        <ChipGroup label="Hotels" value={level} onChange={setLevel} options={[{ value: "Simple", label: "Simple" }, { value: "Boutique", label: "Boutique" }, { value: "Luxury", label: "Luxury" }]} />
      </div>
      <div>
        <div className="flex h-3 overflow-hidden rounded-full" role="img" aria-label={p.lines.map((l) => `${LABEL[l.key]} ${Math.round((l.amount / sum) * 100)}%`).join(", ")}>
          {p.lines.map((l, i) => <span key={l.key} style={{ flex: l.amount }} className={["bg-ink", "bg-forest", "bg-ochre"][i]} />)}
        </div>
        <table className="mt-3 w-full tabular-nums">
          <tbody>
            {p.lines.map((l) => <tr key={l.key} className="border-b border-line"><td className="py-2.5">{LABEL[l.key]}<small className="block text-small text-mute">{Math.round((l.amount / sum) * 100)}%</small></td><td className="text-right">{formatMoney(l.amount)}</td></tr>)}
            <tr className="border-b border-line"><td className="py-2.5">Shop commissions<small className="block text-small text-mute">We never stop at shops for a cut</small></td><td className="text-right">USD 0</td></tr>
            <tr><td className="pt-3 text-lead font-semibold">Total</td><td className="pt-3 text-right text-lead font-semibold">{formatMoney(p.total)}</td></tr>
          </tbody>
        </table>
        <p className="mt-1 text-small text-mute">about {formatMoney(p.perPerson)} per person · sample numbers</p>
      </div>
    </div>
  );
}
