"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import { useState, useSyncExternalStore } from "react";
import type { TripSummary } from "@/lib/data/catalog";

import { Sheet } from "@/components/ui/Sheet";
import { ButtonLink } from "@/components/ui/Button";

/** Compare up to 3 trips (mockup cmpBar / cmpSheet). The picks live in this browser tab only. */
type TripPick = Pick<TripSummary, "slug" | "name" | "nights" | "bestMonthsText" | "pickThisIf" | "startStops" | "from" | "totalFor2" | "beachDays" | "hardDays">;
let picks: TripPick[] = [];
const subs = new Set<() => void>();
const emit = () => subs.forEach((l) => l());
const useCompare = () => useSyncExternalStore((l) => { subs.add(l); return () => subs.delete(l); }, () => picks, () => picks);
let note = "";

export function CompareButton({ trip }: { trip: TripPick }) {
  const list = useCompare(), on = list.some((x) => x.slug === trip.slug);
  const toggle = () => {
    if (on) picks = picks.filter((x) => x.slug !== trip.slug);
    else if (picks.length >= 3) { note = "You can compare up to 3 trips."; }
    else picks = [...picks, trip];
    emit();
  };
  return (
    <button type="button" aria-pressed={on} onClick={toggle}
      className={`min-h-[44px] rounded-full px-3 text-[14px] font-medium shadow-[0_2px_8px_rgba(0,0,0,.15)] ${on ? "bg-ink text-white" : "bg-white/[.92] text-ink"}`}>
      {on ? "✓ Comparing" : "+ Compare"}
    </button>
  );
}

/** The dark bar at the bottom while trips are picked, and the comparison sheet. */
export function CompareBar() {
  const formatMoney = useMoney(); // prices in the visitor's currency
  const list = useCompare(), [open, setOpen] = useState(false);
  if (!list.length) return null;
  const rows: [string, (t: TripPick) => React.ReactNode][] = [
    ["Nights", (t) => t.nights], ["Best months", (t) => t.bestMonthsText ?? ""], ["Pick this if", (t) => t.pickThisIf ?? ""],
    ["Route", (t) => t.startStops.join(" · ")], ["Beach days", (t) => t.beachDays ?? "–"], ["Hard days", (t) => t.hardDays ?? "–"], ["From, per person", (t) => formatMoney(t.from.Simple)], ["Total, 2 people · Simple", (t) => formatMoney(t.totalFor2.Simple)],
  ];
  return (
    <>
      {!open && <div className="fixed bottom-[86px] left-1/2 z-[60] flex max-w-[calc(100%-24px)] -translate-x-1/2 items-center gap-2.5 rounded-full bg-ink py-1.5 pl-3 pr-2 text-white shadow-[0_10px_30px_rgba(0,0,0,.25)] sm:bottom-4 sm:py-2 sm:pl-4 sm:pr-2.5">
        <span className="hidden truncate sm:block">{list.map((t) => t.name).join(" · ")}</span>
        <button type="button" disabled={list.length < 2} onClick={() => setOpen(true)} className="min-h-[44px] shrink-0 rounded-full bg-lime px-4 font-medium text-ink disabled:opacity-70">{list.length < 2 ? "Pick one more to compare" : `Compare ${list.length} trips`}</button>
        <button type="button" onClick={() => { picks = []; note = ""; emit(); }} className="min-h-[44px] shrink-0 px-2 font-medium underline">Clear</button>
      </div>}
      {note && <span className="sr-only" role="status">{note}</span>}
      <Sheet open={open} onClose={() => setOpen(false)} title="Compare trips">
        <div className="-mx-5 overflow-x-auto px-5">
          <table className="min-w-[520px] border-collapse text-left text-[15px]">
            <thead><tr><th className="w-[120px]" />{list.map((t) => <th key={t.slug} className="px-2 pb-2 align-bottom text-[17px] font-medium">{t.name}</th>)}</tr></thead>
            <tbody>
              {rows.map(([k, f]) => <tr key={k} className="border-t border-line"><th className="py-2.5 pr-2 align-top text-[14px] font-medium text-mute">{k}</th>{list.map((t) => <td key={t.slug} className="px-2 py-2.5 align-top tabular-nums">{f(t)}</td>)}</tr>)}
              <tr><th />{list.map((t) => <td key={t.slug} className="px-2 pt-2"><ButtonLink href={`/trips/${t.slug}`} variant="outline">See trip</ButtonLink></td>)}</tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[14px] text-mute">Swipe sideways on a phone.</p>
      </Sheet>
    </>
  );
}
