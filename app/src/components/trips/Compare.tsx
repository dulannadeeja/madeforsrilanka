"use client";
import { useMoney } from "@/lib/pricing/useMoney";
import { useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { useBestMonths } from "@/i18n/months";
import type { TripSummary } from "@/lib/data/catalog";

import { Sheet } from "@/components/ui/Sheet";
import { ButtonLink } from "@/components/ui/Button";

/** Compare up to 3 trips (mockup cmpBar / cmpSheet). The picks live in this browser tab only. */
type TripPick = Pick<TripSummary, "slug" | "name" | "nights" | "bestMonths" | "pickThisIf" | "startStops" | "from" | "totalFor2" | "beachDays" | "hardDays">;
let picks: TripPick[] = [];
const subs = new Set<() => void>();
const emit = () => subs.forEach((l) => l());
const useCompare = () => useSyncExternalStore((l) => { subs.add(l); return () => subs.delete(l); }, () => picks, () => picks);
let note = false; // "You can compare up to 3 trips." for screen readers

export function CompareButton({ trip }: { trip: TripPick }) {
  const t = useTranslations("Compare");
  const list = useCompare(), on = list.some((x) => x.slug === trip.slug);
  const toggle = () => {
    if (on) picks = picks.filter((x) => x.slug !== trip.slug);
    else if (picks.length >= 3) { note = true; }
    else picks = [...picks, trip];
    emit();
  };
  return (
    <button type="button" aria-pressed={on} onClick={toggle}
      className={`min-h-[44px] rounded-full px-3 text-[14px] font-medium shadow-[0_2px_8px_rgba(0,0,0,.15)] ${on ? "bg-ink text-white" : "bg-white/[.92] text-ink"}`}>
      {on ? t("comparing") : t("add")}
    </button>
  );
}

/** The dark bar at the bottom while trips are picked, and the comparison sheet. */
export function CompareBar() {
  const t = useTranslations("Compare"), bestText = useBestMonths();
  const formatMoney = useMoney(); // prices in the visitor's currency
  const list = useCompare(), [open, setOpen] = useState(false);
  if (!list.length) return null;
  const rows: [string, (t: TripPick) => React.ReactNode][] = [
    [t("rows.nights"), (x) => x.nights], [t("rows.best"), (x) => bestText(x.bestMonths)], [t("rows.pickIf"), (x) => x.pickThisIf ?? ""],
    [t("rows.route"), (x) => x.startStops.join(" · ")], [t("rows.beach"), (x) => x.beachDays ?? "–"], [t("rows.hard"), (x) => x.hardDays ?? "–"], [t("rows.from"), (x) => formatMoney(x.from.Simple)], [t("rows.total"), (x) => formatMoney(x.totalFor2.Simple)],
  ];
  return (
    <>
      {!open && <div className="fixed bottom-[86px] left-1/2 z-[60] flex w-max max-w-[calc(100%-24px)] -translate-x-1/2 items-center gap-1.5 sm:gap-2.5 rounded-full bg-ink py-1.5 pl-3 pr-2 text-white shadow-[0_10px_30px_rgba(0,0,0,.25)] sm:bottom-4 sm:py-2 sm:pl-4 sm:pr-2.5">
        <span className="hidden truncate sm:block">{list.map((x) => x.name).join(" · ")}</span>
        <button type="button" disabled={list.length < 2} onClick={() => setOpen(true)} className="min-h-[44px] min-w-0 rounded-full bg-lime px-4 py-1.5 text-center font-medium leading-tight text-ink disabled:opacity-70">{list.length < 2 ? t("pickOne") : t("compareN", { n: list.length })}</button>
        <button type="button" onClick={() => { picks = []; note = false; emit(); }} className="min-h-[44px] shrink-0 px-2 font-medium underline">{t("clear")}</button>
      </div>}
      {note && <span className="sr-only" role="status">{t("max")}</span>}
      <Sheet open={open} onClose={() => setOpen(false)} title={t("title")}>
        {/* Each row: the label on its own line, then one column per trip, so 2 or 3 trips fit a phone without sideways scrolling (Dulan, 2026-12-04) */}
        <table className="w-full table-fixed border-collapse text-left text-[15px] [overflow-wrap:anywhere]">
          <thead><tr>{list.map((x) => <th key={x.slug} className="px-1.5 pb-2 align-bottom text-[17px] font-medium leading-tight first:pl-0">{x.name}</th>)}</tr></thead>
          {rows.map(([k, f]) => (
            <tbody key={k} className="border-t border-line">
              <tr><th colSpan={list.length} className="pt-2.5 text-[14px] font-medium text-mute">{k}</th></tr>
              <tr>{list.map((x) => <td key={x.slug} className="px-1.5 pb-2.5 pt-0.5 align-top tabular-nums first:pl-0">{f(x)}</td>)}</tr>
            </tbody>))}
          <tbody><tr>{list.map((x) => <td key={x.slug} className="px-1.5 pt-2 first:pl-0"><ButtonLink href={`/trips/${x.slug}`} variant="outline">{t("seeTrip")}</ButtonLink></td>)}</tr></tbody>
        </table>
      </Sheet>
    </>
  );
}
