/**
 * Full Kotiya test, Step 1d extra (Dulan, 2026-12-16: "yes, add it to the full test"): thin days and missing popular things. Not in `npm test`.
 *   ACT_OUT=<dir> npx vitest run -c vitest.sweep.config.ts src/sweep/activities      (in app/; about 10 s)
 * (a) Every live trip × route, every stay day: the things the guest can choose on the trip page (included + add-ons, the "near and along
 *     the way" extras are seeded into the add-ons), counted with the trip page's own `stopsOf` (components/trip/DayList.tsx), in all and per month
 *     (things closed that month not counted, as the page's month words do).
 * (b) Every live thing with popularity 40+ (seed/popularity.json) that is on 0 or 1 live trips, with the reason from the data.
 * Writes <dir>/activities.md and <dir>/answers/ACT.txt.gz.
 */
import { it } from "vitest";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { getDb } from "@/lib/data/db";
import * as S from "@/db/schema";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { getPlannerData } from "@/lib/data/planner";
import { derive, planFromQuery } from "@/lib/trips/plan";
import { dayLength } from "@/lib/trips/days";
import { stopsOf } from "@/components/trip/DayList";
import POP from "@/db/seed/popularity.json";
import TADD from "@/db/seed/trip-addons.json";

const OUT = process.env.ACT_OUT ?? "activities-out";
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const td = ((k: string) => k) as unknown as Parameters<typeof stopsOf>[2]; // words are not needed: only which things the day lists
const off = (t: TripDetail, id: string, mon: number) => { const m = t.experiences[id]?.months; return !!m && !m.includes(mon); };

it("thin days and missing popular things", async () => {
  const t0 = Date.now(), P = await getPlannerData(), db = await getDb(), exps = await db.select().from(S.experiences);
  const TD: Record<string, TripDetail> = {};
  for (const slug of Object.keys(P.trips)) TD[slug] = (await getTripDetail(slug)) as TripDetail;
  const lines = ["# trip|route|day|place => choices in all|ids (i: included, a: add-on)|months with 0 choices|months with 1 choice"];
  type DayRow = { trip: string; route: string; day: string; place: string; n: number; ids: string[]; zeroIn: string[]; oneIn: string[] };
  const days: DayRow[] = [], onTrips: Record<string, Set<string>> = {}, sleeps: Record<string, Set<string>> = {};
  for (const [slug, t] of Object.entries(TD)) for (const route of t.routes) {
    const q = `adults=2&level=Boutique${route.variant !== t.routes[0]?.variant ? `&route=${route.variant}` : ""}`, p = planFromQuery(t, q), v = derive(t, p);
    for (const d of route.days) for (const id of [...d.included, ...d.addOns]) if (!t.experiences[id]?.hidden) (onTrips[id] ??= new Set()).add(slug);
    for (const r of v.rows) (sleeps[r.to] ??= new Set()).add(slug);
    for (const r of v.rows) {
      // a stay day: not the landing day, not the drive to the airport (not a row), not a moving day; a moving row of 2+ nights has stay days too
      const stay = r.i > 0 && r.to !== "airport" && (r.from === r.to || (dayLength(r.dayLabel) || 1) > 1);
      if (!stay) continue;
      const L = stopsOf({ t, plan: p }, r, td).filter((s) => s.id), ids = L.map((s) => (s.inc ? "i:" : "a:") + s.id);
      const per = MON.map((_, m) => L.filter((s) => !off(t, s.id!, m)).length);
      const row = { trip: slug, route: route.variant, day: r.dayLabel, place: r.to, n: L.length, ids, zeroIn: MON.filter((_, m) => per[m] === 0), oneIn: MON.filter((_, m) => per[m] === 1) };
      days.push(row);
      lines.push(`${slug}|${route.variant}|${r.dayLabel}|${r.to} => ${row.n}|${ids.join("+") || "-"}|${row.zeroIn.join(" ") || "-"}|${row.oneIn.join(" ") || "-"}`);
    }
  }
  // (b) popular things on 0 or 1 live trips
  const decisions = readFileSync("../decisions.md", "utf8").split("\n");
  const scores = (POP as { scores: Record<string, number> }).scores, about = (TADD as { _about: string })._about;
  const pop = exps.filter((x) => (scores[x.id] ?? 0) >= 40).map((x) => {
    const trips = [...(onTrips[x.id] ?? [])], stop = x.driveStop ?? x.placeId, staying = stop ? [...(sleeps[stop] ?? [])] : [];
    const months = x.months as number[] | null;
    const said = decisions.findLast((l) => /never/i.test(l) && l.toLowerCase().includes(x.id.split("-")[0]));
    const reason = x.status !== "live" ? `hidden (experiences.status = ${x.status})${said ? `; decisions.md: "${said.slice(0, 300)}…"` : ""}`
      : about.toLowerCase().includes(x.id.split("-")[0]) && /never/i.test(about) && about.toLowerCase().includes(`never ${x.id.split("-")[0]}`) ? `never an extra by the add-on rule (seed/trip-addons.json: "…never ${x.id.split("-")[0]}…")${said ? `; decisions.md: "${said.slice(0, 300)}…"` : ""}`
      : !stop ? "no stop is known for it (no drive_stop or place)"
      : !staying.length ? `no live trip sleeps at its stop (${stop})`
      : months && staying.every((s) => TD[s].months && !TD[s].months!.some((m) => months.includes(m))) ? `closed in the best months of every trip that sleeps at ${stop} (open ${months.map((m) => MON[m]).join(" ")})`
      : `other: ${staying.length} trip(s) sleep at ${stop} (${staying.join(", ")}) but do not list it (the 1 h 30 / long-day / once-per-trip add-on rules, or it is on another day there)`;
    return { id: x.id, name: x.name, pop: scores[x.id], status: x.status, trips, reason };
  }).filter((x) => x.trips.length <= 1).sort((a, b) => b.pop - a.pop);
  mkdirSync(`${OUT}/answers`, { recursive: true });
  writeFileSync(`${OUT}/answers/ACT.txt.gz`, gzipSync(lines.join("\n") + "\n"));
  const zero = days.filter((d) => d.n === 0), one = days.filter((d) => d.n === 1), z12 = days.filter((d) => d.zeroIn.length), o12 = days.filter((d) => d.n > 1 && d.oneIn.length);
  const what = (d: DayRow) => d.ids.map((s) => `${s.slice(2)}${s.startsWith("i:") ? " (included)" : " (add-on)"}`).join(", ") || "nothing";
  const md = ["# Thin days and missing popular things (Step 1d extra, 2026-12-16)", "",
    "Asked by Dulan, 2026-12-16: \"in some trips i see one activity for whole day, some popular activites not in the plan or even as a addons\" → \"yes, add it to the full test\". Made by `app/src/sweep/activities.sweep.ts` with the trip page's own code (`stopsOf` in `components/trip/DayList.tsx` on `derive`'s days; the \"near and along the way\" extras are in each day's add-ons, from `seed/trip-addons.json`). No AI.", "",
    "A stay day: a trip-page day row that is not the landing day (Day 1), not the drive to the airport, and not a moving day; a moving row of 2 or more nights counts too (its later days are stay days). Choices = things listed on the day: included + add-ons (hidden things are not offered). Free-time rows (\"Explore …\") count as 0. Per month: things closed that month (`experiences.months`) are not counted.", "",
    `## (a) Stay days (${days.length} on ${Object.keys(TD).length} trips, all routes)`, "",
    `- 0 choices: **${zero.length}**`, `- only 1 choice: **${one.length}**`, `- 0 choices in at least one month: ${z12.length}`, `- 2+ choices, but only 1 in at least one month: ${o12.length}`, "",
    "### Days with 0 or 1 choices", "", "| Trip | Route | Day | Place | Choices | What is there | Months with 0 (closed) |", "| --- | --- | --- | --- | ---: | --- | --- |",
    ...[...zero, ...one].map((d) => `| ${TD[d.trip].name} (\`${d.trip}\`) | ${d.route} | ${d.day} | ${d.place} | ${d.n} | ${what(d)} | ${d.zeroIn.join(" ") || "-"} |`), "",
    "### Days with 2 or more choices that drop to 0 or 1 in some months", "", "| Trip | Route | Day | Place | Choices | Months with 0 | Months with 1 | What is there |", "| --- | --- | --- | --- | ---: | --- | --- | --- |",
    ...days.filter((d) => d.n > 1 && (d.zeroIn.length || d.oneIn.length)).map((d) => `| ${TD[d.trip].name} | ${d.route} | ${d.day} | ${d.place} | ${d.n} | ${d.zeroIn.join(" ") || "-"} | ${d.oneIn.join(" ") || "-"} | ${what(d)} |`), "",
    `## (b) Popular things (popularity 40+) on 0 or 1 live trips: ${pop.length}`, "",
    "Count = live trips (any route) that have it on a day, included or as an add-on (near and along the way included). Hidden things are not counted as offered.", "",
    "| Thing | Popularity | Trips | Reason (from the data) |", "| --- | ---: | --- | --- |",
    ...pop.map((x) => `| ${x.name} (\`${x.id}\`) | ${x.pop} | ${x.trips.length ? x.trips.join(", ") : "0"} | ${x.reason} |`), "",
    `Run time: ${((Date.now() - t0) / 1000).toFixed(0)} s.`];
  writeFileSync(`${OUT}/activities.md`, md.join("\n") + "\n");
}, 600_000);
