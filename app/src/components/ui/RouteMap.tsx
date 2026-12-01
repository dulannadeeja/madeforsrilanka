"use client";
/**
 * Our own Sri Lanka map (no Google Maps fees): OpenStreetMap data in public/map/lka.wasm (PMTiles),
 * road shapes and place coordinates in public/map/routes.json. A route is a list of place ids.
 * Ported from the mockup's RouteMap. maplibre-gl 6.20 (5.x had a critical advisory).
 */
import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";
import type { Map as MLMap, LngLatBoundsLike } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

type Data = { places: Record<string, [number, number]>; legs: Record<string, { line: [number, number][] }>; names?: Record<string, string> };
export type RouteMapHandle = { focus: (i: number) => void; fit: () => void };
type Props = { ids: string[]; label?: (i: number, name: string) => string; onStop?: (i: number) => void; cooperative?: boolean; className?: string; ariaLabel: string };

let ready: Promise<{ data: Data; ml: typeof import("maplibre-gl") }> | null = null;
export function init() {
  if (ready) return ready;
  ready = (async () => {
    const [ml, { Protocol, PMTiles }, buf, data] = await Promise.all([
      import("maplibre-gl"), import("pmtiles"),
      fetch("/map/lka.wasm").then((r) => r.arrayBuffer()), fetch("/map/routes.json").then((r) => r.json() as Promise<Data>),
    ]);
    ml.setWorkerUrl("/maplibre-gl-worker.mjs"); // copied from node_modules on install (package.json postinstall)
    const protocol = new Protocol();
    protocol.add(new PMTiles({ getKey: () => "lka", getBytes: async (o: number, l: number) => ({ data: buf.slice(o, o + l) }) }));
    ml.addProtocol("pmtiles", protocol.tile);
    return { data, ml };
  })();
  return ready;
}

export async function style() {
  const basemaps = await import("@protomaps/basemaps");
  const fl = { ...basemaps.namedFlavor("light"), background: "#EEF1E6", earth: "#F5F5EB", water: "#BFD8DC", park_a: "#DCE8CC", park_b: "#D3E2C2",
    wood_a: "#D6E4C8", wood_b: "#CCDDBB", scrub_a: "#E3EBD5", scrub_b: "#DCE6CB", beach: "#F2E8CC", highway: "#FFFFFF", major: "#FFFFFF",
    ocean_label: "#5E8C92", city_label: "#3A3A32", city_label_halo: "#F5F5EB", subplace_label: "#6E6E64", state_label: "#9A9A8C" };
  const layers = JSON.parse(JSON.stringify(basemaps.layers("protomaps", fl, { lang: "en" }).filter((l) => !("layout" in l && l.layout && "icon-image" in l.layout)))
    .replace(/"Noto Sans (Regular|Medium|Italic)"/g, (_m: string, w: string) => `"noto-sans-${w.toLowerCase()}"`));
  return { version: 8 as const, glyphs: `${location.origin}/map/fonts/{fontstack}/{range}.wasm`,
    sources: { protomaps: { type: "vector" as const, url: "pmtiles://lka", attribution: '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> · <a href="https://protomaps.com">Protomaps</a>' } }, layers };
}

function features(d: Data, ids: string[], label?: Props["label"]) {
  const P = d.places, loop = ids.length > 1 && ids[0] === ids[ids.length - 1], uniq = loop ? ids.slice(0, -1) : ids;
  const lines = ids.slice(1).map((id, i) => d.legs[ids[i] + "|" + id]?.line ?? [[P[ids[i]][1], P[ids[i]][0]], [P[id][1], P[id][0]]]);
  return {
    route: { type: "FeatureCollection" as const, features: lines.map((c) => ({ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: c } })) },
    stops: { type: "FeatureCollection" as const, features: uniq.map((id, i) => {
      const nm = d.names?.[id] ?? id;
      return { type: "Feature" as const, properties: { n: String(i + 1), name: label ? label(i, nm) : nm }, geometry: { type: "Point" as const, coordinates: [P[id][1], P[id][0]] } };
    }) },
  };
}

export const RouteMap = forwardRef<RouteMapHandle, Props>(function RouteMap({ ids, label, onStop, cooperative = true, className, ariaLabel }, ref) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const data = useRef<Data | null>(null);
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bounds = (ml: typeof import("maplibre-gl"), d: Data) => { const b = new ml.LngLatBounds(); ids.forEach((id) => b.extend([d.places[id][1], d.places[id][0]])); return b as LngLatBoundsLike; };

  useImperativeHandle(ref, () => ({
    focus: (i) => { const d = data.current, m = map.current, id = ids[i]; if (!d || !m || !id) return; const p = d.places[id]; m.flyTo({ center: [p[1], p[0]], zoom: Math.max(m.getZoom(), 9.5), duration: reduce() ? 0 : 900 }); },
    fit: () => { const d = data.current, m = map.current; if (d && m) import("maplibre-gl").then((ml) => m.fitBounds(bounds(ml, d), { padding: 48 })); },
  }));

  useEffect(() => {
    let off = false;
    (async () => {
      const { data: d, ml } = await init();
      if (off || !el.current) return;
      data.current = d;
      const m = new ml.Map({ container: el.current, style: await style(), bounds: bounds(ml, d), fitBoundsOptions: { padding: 48 }, attributionControl: { compact: true },
        dragRotate: false, pitchWithRotate: false, cooperativeGestures: cooperative, maxBounds: [[78.6, 5.2], [82.9, 10.3]], minZoom: 6 });
      map.current = m;
      m.touchZoomRotate.disableRotation();
      m.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      m.on("load", () => {
        const f = features(d, ids, label);
        m.addSource("route", { type: "geojson", data: f.route });
        m.addSource("stops", { type: "geojson", data: f.stops });
        m.addLayer({ id: "route-case", type: "line", source: "route", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "#14140F", "line-width": 7, "line-opacity": 0.85 } });
        m.addLayer({ id: "route", type: "line", source: "route", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "#BEFF50", "line-width": 3.8 } });
        m.addLayer({ id: "stop", type: "circle", source: "stops", paint: { "circle-radius": 11, "circle-color": "#FFFFFF", "circle-stroke-color": "#14140F", "circle-stroke-width": 2 } });
        m.addLayer({ id: "stop-n", type: "symbol", source: "stops", layout: { "text-field": ["get", "n"], "text-font": ["noto-sans-medium"], "text-size": 11.5, "text-allow-overlap": true, "text-ignore-placement": true }, paint: { "text-color": "#14140F" } });
        m.addLayer({ id: "stop-name", type: "symbol", source: "stops", layout: { "text-field": ["get", "name"], "text-font": ["noto-sans-medium"], "text-size": 14, "text-variable-anchor": ["left", "right", "top", "bottom"], "text-radial-offset": 1.25, "text-justify": "auto" }, paint: { "text-color": "#14140F", "text-halo-color": "#FFFFFF", "text-halo-width": 2 } });
        if (onStop) m.on("click", "stop", (e) => onStop(Number(e.features?.[0]?.properties?.n) - 1));
      });
    })().catch(() => { if (el.current) el.current.textContent = ids.join(" · "); });
    return () => { off = true; map.current?.remove(); map.current = null; };
    // ids are fixed for one map; a new route mounts a new map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join("|")]);

  return <div ref={el} role="region" aria-label={ariaLabel} className={className ?? "h-[240px] overflow-hidden rounded-[20px] bg-[#EEF1E6]"} />;
});
