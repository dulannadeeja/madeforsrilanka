"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { RouteMap, type RouteMapHandle } from "@/components/ui/RouteMap";
import { Icon } from "@/components/ui/Icon";
import { useTrip, placeName } from "./context";
import { stopsOf } from "./DayList";

/** Full-screen map: day tabs on top, the route, and the stops of the chosen day below. */
export function FullMap({ open, day, onClose }: { open: boolean; day: number; onClose: () => void }) {
  const T = useTrip(), { t, rows, route } = T, tr = useTranslations("Trip"), tm = useTranslations("Trip.Map"), td = useTranslations("Trip.Days");
  const [cur, setCur] = useState(day);
  const map = useRef<RouteMapHandle>(null), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    box.current?.querySelector("button")?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", key);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", key); };
  }, [open, onClose]);
  const r = rows[cur];
  useEffect(() => { if (open && r) { const i = route.placeIds.indexOf(r.to); if (i > -1) setTimeout(() => map.current?.focus(i), 400); } }, [open, r, route.placeIds]);
  if (!open) return null;
  const dayOf = (id: string) => rows.filter((x) => x.to === id).map((x) => x.dayLabel.replace(/^Day /, ""));
  return (
    <div ref={box} role="dialog" aria-modal="true" aria-label={tm("mapOf", { name: t.name })} className="fixed inset-0 z-50 grid grid-rows-[auto_auto_1fr_auto] bg-page">
      <div className="flex items-center gap-3 px-4 py-2"><button type="button" onClick={onClose} aria-label={tm("close")} className="grid size-11 place-items-center rounded-full bg-tint"><Icon name="close" /></button><b className="text-lg font-semibold">{t.name}</b></div>
      <nav aria-label={tm("days")} className="flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {rows.map((x, i) => <button key={i} type="button" aria-pressed={i === cur} onClick={() => setCur(i)} className={`min-h-[44px] shrink-0 rounded-full px-4 font-medium ${i === cur ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>{x.dayLabel}</button>)}
      </nav>
      <RouteMap ref={map} ids={route.placeIds} cooperative={false} className="h-full min-h-[240px] w-full bg-[#EEF1E6]" ariaLabel={tr("routeMap", { name: t.name })}
        label={(i, nm) => { const d = dayOf(route.placeIds[i]); return (i === 0 && !d.length ? tm("start") : d.length ? tm("day", { days: d.join(", ") }) : "") + (nm ? " · " + nm : ""); }}
        onStop={(i) => { const j = rows.findIndex((x) => x.to === route.placeIds[i]); if (j > -1) setCur(j); }} />
      {r && <div className="flex gap-3 overflow-x-auto p-4 [scrollbar-width:none]">
        {stopsOf(T, r, td).map((s, i) => (
          <article key={s.key} className="grid w-[260px] shrink-0 gap-0.5 rounded-[20px] bg-card p-4">
            <small className="text-small text-mute">{tm("stop", { day: r.dayLabel.toUpperCase(), n: i + 1 })}</small><b className="font-semibold">{s.name}</b><span className="text-small text-mute">{placeName(t, r.to)}</span>
            <button type="button" onClick={() => T.openStop(s.key)} className="inline-flex min-h-[44px] w-fit items-center gap-1 font-medium underline">{tr("seeDetails")} <Icon name="chev" size={16} /></button>
          </article>
        ))}
        {!stopsOf(T, r, td).length && <p className="text-mute">{r.title} · {placeName(t, r.to)}</p>}
      </div>}
    </div>
  );
}
