"use client";
/** Our Sri Lanka map with one price pin per place (Things to do). Tapping a pin opens its page. Pin positions are approximate samples. */
import { useEffect, useRef } from "react";
import { useMoney } from "@/lib/pricing/useMoney";
import { useRouter } from "next/navigation";
import type { Map as MLMap, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { init, style, whenNear } from "./RouteMap";

/** `usd` is shown in the visitor's currency. */
export type Pin = { id: string; lat: number; lng: number; usd: number; name: string; href: string };

/** `near`: how close to the screen the map must come before it loads (see `whenNear`). */
export function PinMap({ pins, className, ariaLabel, near }: { pins: Pin[]; className?: string; ariaLabel: string; near?: string }) {
  const el = useRef<HTMLDivElement>(null), map = useRef<MLMap | null>(null), marks = useRef<Marker[]>([]);
  const router = useRouter();
  const money = useMoney(), cur = money(1);
  const key = pins.map((p) => p.id).join("|") + cur; // redraw the pins when the currency changes
  useEffect(() => {
    let off = false;
    const draw = async () => {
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
        a.href = p.href; a.setAttribute("aria-label", `${p.name}, ${money(p.usd)}`);
        // mockup .xpin: a dark price pill with a little point, lime on hover; the link stays 44 px tall to tap
        a.className = "group grid min-h-[44px] min-w-[44px] place-items-center";
        const pill = document.createElement("span");
        pill.textContent = money(p.usd);
        pill.className = "relative whitespace-nowrap rounded-full bg-ink px-[9px] py-[5px] text-[14px] font-semibold tabular-nums text-white shadow-[0_4px_12px_rgba(0,0,0,.25)] transition-transform after:absolute after:-bottom-[5px] after:left-1/2 after:size-[9px] after:-translate-x-1/2 after:rotate-45 after:rounded-[1px] after:bg-ink group-hover:scale-[1.08] group-hover:bg-lime group-hover:text-ink group-hover:after:bg-lime group-focus-visible:bg-lime group-focus-visible:text-ink";
        a.appendChild(pill);
        a.addEventListener("click", (e) => { e.preventDefault(); router.push(p.href); });
        return new ml.Marker({ element: a }).setLngLat([p.lng, p.lat]).addTo(map.current!);
      });
      if (pins.length) { const b = new ml.LngLatBounds(); pins.forEach((p) => b.extend([p.lng, p.lat])); map.current.fitBounds(b, { padding: 50, maxZoom: 9, duration: 0 }); }
    };
    const stop = el.current ? whenNear(el.current, () => draw().catch(() => { if (el.current) el.current.textContent = pins.map((p) => p.name).join(" · "); }), near) : () => {};
    return () => { off = true; stop(); };
    // pins are compared by id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => () => { map.current?.remove(); map.current = null; }, []);
  return <div ref={el} role="region" aria-label={ariaLabel} className={className ?? "h-[360px] overflow-hidden rounded-[24px] bg-[#EEF1E6]"} />;
}
