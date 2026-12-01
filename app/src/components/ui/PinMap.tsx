"use client";
/** Our Sri Lanka map with one price pin per place (Things to do). Tapping a pin opens its page. Pin positions are approximate samples. */
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { Map as MLMap, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { init, style } from "./RouteMap";

export type Pin = { id: string; lat: number; lng: number; label: string; name: string; href: string };

export function PinMap({ pins, className, ariaLabel }: { pins: Pin[]; className?: string; ariaLabel: string }) {
  const el = useRef<HTMLDivElement>(null), map = useRef<MLMap | null>(null), marks = useRef<Marker[]>([]);
  const router = useRouter();
  const key = pins.map((p) => p.id).join("|");
  useEffect(() => {
    let off = false;
    (async () => {
      const { ml } = await init();
      if (off || !el.current) return;
      if (!map.current) {
        map.current = new ml.Map({ container: el.current, style: await style(), center: [80.7, 7.6], zoom: 6.6, attributionControl: { compact: true },
          dragRotate: false, pitchWithRotate: false, cooperativeGestures: true, maxBounds: [[78.6, 5.2], [82.9, 10.3]], minZoom: 6 });
        map.current.touchZoomRotate.disableRotation();
        map.current.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      }
      marks.current.forEach((m) => m.remove());
      marks.current = pins.map((p) => {
        const a = document.createElement("a");
        a.href = p.href; a.textContent = p.label; a.setAttribute("aria-label", `${p.name}, ${p.label}`);
        a.className = "inline-flex min-h-[44px] items-center rounded-full bg-card px-3 text-small font-semibold tabular-nums text-ink shadow-[0_2px_8px_rgba(20,20,15,.25),inset_0_0_0_1.5px_var(--color-ink)]";
        a.addEventListener("click", (e) => { e.preventDefault(); router.push(p.href); });
        return new ml.Marker({ element: a }).setLngLat([p.lng, p.lat]).addTo(map.current!);
      });
      if (pins.length) { const b = new ml.LngLatBounds(); pins.forEach((p) => b.extend([p.lng, p.lat])); map.current.fitBounds(b, { padding: 50, maxZoom: 9, duration: 0 }); }
    })().catch(() => { if (el.current) el.current.textContent = pins.map((p) => p.name).join(" · "); });
    return () => { off = true; };
    // pins are compared by id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => () => { map.current?.remove(); map.current = null; }, []);
  return <div ref={el} role="region" aria-label={ariaLabel} className={className ?? "h-[360px] overflow-hidden rounded-[24px] bg-[#EEF1E6]"} />;
}
