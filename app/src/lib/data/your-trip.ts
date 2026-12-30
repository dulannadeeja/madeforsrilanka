import "server-only";
// The "Your trip" page (switchover S4b): a saved Kotiya 2.0 plan with the names and photos of its stops and things.
import { inArray } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "./db";
import { getItineraryRates } from "./catalog";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { getSavedPlan } from "@/lib/kotiya/serve/serve";
import { thingWords } from "@/lib/pricing/itinerary";

const PHOTOS = 5; // as the ready trips' gallery

type Result = NonNullable<Awaited<ReturnType<typeof getSavedPlan>>>["result"];
/**
 * Kotiya's notes for this option (DESIGN.md "Your trip"): what the guest asked for and the trip does not keep (the
 * result's conflicts, which are about the best fit, so only on the first option), a closest night count, an "OK" or
 * other-season month, and why this option is longer or what it keeps.
 */
export function notesFor(r: Result, o: number) {
  const x = r.options[o], season = x.reasons.filter((q) => q.key === "seasonPoor" || q.key === "seasonRoute");
  return [...(o === 0 ? [...(r.closest ? [r.closest] : []), ...r.conflicts] : []), ...season, ...(x.longer ? [x.longer] : []), ...(x.keeps ? [x.keeps] : [])];
}

export async function getYourTrip(id: string, o: number) {
  if (!/^[a-z0-9]{12}$/.test(id) || !Number.isInteger(o) || o < 0) return null;
  const db = await getDb(), saved = await getSavedPlan(db as unknown as Db, id);
  const option = saved?.result.options[o];
  if (!saved || !option) return null;
  const it = option.itinerary;
  const stops = [...new Set(it.stays.map((s) => s.stop))];
  const things = [...new Set(it.days.flatMap((d) => d.items.filter((i) => i.kind !== "free").map((i) => i.thing)))];
  const [places, exps, rates] = await Promise.all([
    stops.length ? db.select({ id: t.places.id, name: t.places.name, images: t.places.images }).from(t.places).where(inArray(t.places.id, [...stops, ...it.days.map((d) => d.stop)])) : [],
    things.length ? db.select({ id: t.experiences.id, name: t.experiences.name, image: t.experiences.image }).from(t.experiences).where(inArray(t.experiences.id, things)) : [],
    getItineraryRates(),
  ]);
  const place = Object.fromEntries(places.map((p) => [p.id, p])), exp = Object.fromEntries(exps.map((x) => [x.id, x]));
  // a note names a thing or place Kotiya did not know by its id: look the name up; none (gone) gives null, so the page
  // says "one thing you picked" and never shows an id
  const notes = notesFor(saved.result, o), ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  const asked = new Set([...(saved.answers.mustDo ?? []), ...(saved.answers.include ?? [])]);
  const refs = [...new Set(notes.flatMap((n) => Object.values(n.params)).filter((v): v is string => typeof v === "string" && asked.has(v)))];
  const [rx, rp] = refs.length ? await Promise.all([
    db.select({ id: t.experiences.id, name: t.experiences.name }).from(t.experiences).where(inArray(t.experiences.id, refs)),
    db.select({ id: t.places.id, name: t.places.name }).from(t.places).where(inArray(t.places.id, refs)),
  ]) : [[], []];
  const named = Object.fromEntries([...rx, ...rp].map((x) => [x.id, x.name]));
  const shown = notes.map((n) => ({ key: n.key, params: Object.fromEntries(Object.entries(n.params).map(([k, v]) =>
    [k, typeof v === "string" && asked.has(v) && ID.test(v) ? (named[v] ?? null) : v])) }));
  // the stops in the trip's order, then its main things; never a raw id on the page
  const keys = [...stops.map((s) => place[s]?.images[0]), ...things.map((x) => exp[x]?.image)].filter((k): k is string => !!k);
  const photos = [...new Set(keys)].slice(0, PHOTOS).map((k) => ({ src: `/img/${k}.jpg` }));
  return {
    saved, option, it, photos, words: thingWords(it, rates, saved.answers.ages), notes: shown,
    options: saved.result.options.map((x) => x.role),
    placeName: (pid: string) => place[pid]?.name ?? "",
    thingName: (tid: string) => exp[tid]?.name ?? "",
  };
}
