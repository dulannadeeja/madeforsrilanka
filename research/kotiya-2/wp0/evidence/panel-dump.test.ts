import { beforeAll, describe, it } from "vitest";
import { writeFileSync } from "node:fs";
import { getDb } from "@/lib/data/db";
import { getPlannerData } from "@/lib/data/planner";
import type { MatchTrip } from "@/lib/match";
import type { Who } from "@/lib/planner";
import { loadKnowledge } from "@/lib/kotiya/knowledge/load";
import type { Knowledge } from "@/lib/kotiya/knowledge/types";
import type { Answers } from "@/lib/kotiya/profile/profile";
import { planTrips } from "@/lib/kotiya/plan";

const OUT = "/tmp/claude-0/-home-user/dd317d64-3411-539b-ad14-59e6432305fe/scratchpad/wp0/panel-outputs.md";
const GROUP: Record<string, Who> = { couples: "couple", families: "family", friends: "friends", slow: "slow", solo: "solo", honeymoon: "honeymoon" };
const AGES: Record<Who, number[]> = { couple: [35, 33], honeymoon: [30, 29], friends: [28, 29, 30], solo: [30], slow: [68, 66], family: [40, 38, 10, 7] };
let trips: MatchTrip[], k: Knowledge, md = "";

beforeAll(async () => {
  trips = [...(await getPlannerData()).match.trips].sort((a, b) => (a.slug < b.slug ? -1 : 1));
  k = await loadKnowledge(await getDb());
}, 120_000);

const sn = (id: string) => k.stops[id]?.name ?? id;
const tn = (id: string) => k.things[id]?.name ?? id;
function dump(title: string, a: Answers) {
  md += `\n\n## ${title}\nAnswers: \`${JSON.stringify(a)}\`\n`;
  let r;
  try { r = planTrips(a, k); } catch (e) { md += `ERROR: ${(e as Error).message}\n`; return; }
  md += `status=${r.status} asked=${r.asked} nights=${r.nights} closest=${JSON.stringify(r.closest)} searchComplete=${r.searchComplete} options=${r.options.length}\n`;
  md += `conflicts: ${JSON.stringify(r.conflicts)}\n`;
  r.options.forEach((o, i) => {
    const it = o.itinerary;
    md += `\n### Option ${i + 1} role=${o.role} — "${it.name}" / ${it.plainLine} (source ${JSON.stringify(it.source)}) nights=${it.totalNights} month=${it.month}\n`;
    md += `reasons: ${JSON.stringify(o.reasons)}\n`;
    md += `stays: ${it.stays.map((s) => `${sn(s.stop)} ${s.nights}n (${s.transport})`).join(" → ")}  [hotel changes: ${it.stays.length}]\n`;
    md += `provisional: ${JSON.stringify(it.provisional)}\n`;
    md += `extras: ${JSON.stringify(o.extras)}\n`;
    {
      const flags: string[] = []; let empty = 0, drive = 0, maxDay = 0;
      for (const d of it.days) {
        drive += d.driveMin;
        const real = d.items.filter((x) => x.kind !== "free");
        if (!real.length) empty++;
        const side = (id: string, stop: string) => { const e = k.things[id]; if (!e) return 0; if (e.drives[stop] != null) return e.drives[stop]; return e.driveStop === stop ? (e.driveMinutes ?? 0) : -1; };
        const tot = real.reduce((a2, x) => a2 + x.minutes + 2 * Math.max(0, side(x.thing, d.stop)), 0) + d.driveMin; if (tot > maxDay) maxDay = tot;
        if (tot > 600) flags.push(`D${d.n} heavy ${tot}m (items+2x side-trip+drive)`);
        const moved = d.driveMin > 0;
        const sun = real.filter((x) => x.slot === "sunrise");
        if (sun.length > 1) flags.push(`D${d.n} ${sun.length} sunrise items: ${sun.map((x) => tn(x.thing)).join(" + ")}`);
        if (moved && d.from) for (const x of sun) { const e = k.things[x.thing]; const toDest = e?.drives[d.stop] ?? (e?.driveStop === d.stop ? e?.driveMinutes : undefined); const toFrom = e?.drives[d.from] ?? (e?.driveStop === d.from ? e?.driveMinutes : undefined);
          if (toDest != null && (toFrom == null || toDest <= toFrom)) flags.push(`D${d.n} sunrise "${tn(x.thing)}" is by the destination ${sn(d.stop)} (${toDest} min) on a ${d.driveMin}-min drive day from ${sn(d.from)}`); }
        if (d.n === 1) for (const x of real) if (x.slot === "sunrise" || x.minutes >= 150) flags.push(`D1 arrival-day "${tn(x.thing)}" ${x.slot} ${x.minutes}m`);
        for (const x of real) { const e = k.things[x.thing]; const sd = side(x.thing, d.stop); if (sd >= 90) flags.push(`D${d.n} "${tn(x.thing)}" is ${sd} min one-way from ${sn(d.stop)}`);
          if (e?.effort === "Hard" && Math.max(...a.ages) >= 65) flags.push(`D${d.n} Hard "${tn(x.thing)}" for age ${Math.max(...a.ages)}`);
          if (e?.months && it.month != null && !e.months.includes(it.month)) flags.push(`D${d.n} "${tn(x.thing)}" not open in month ${it.month}`);
          if (moved && x.slot === "evening" && d.from && side(x.thing, d.from) >= 0 && side(x.thing, d.from) < Math.max(0, side(x.thing, d.stop))) flags.push(`D${d.n} evening "${tn(x.thing)}" is nearer the base just left (${sn(d.from)})`); }
      }
      md += `AUDIT: empty days ${empty}/${it.days.length}; total drive ${drive} min; longest day ${maxDay} min; flags: ${flags.length ? "\n  - " + flags.join("\n  - ") : "none"}\n`;
    }
    for (const d of it.days) {
      md += `- Day ${d.n} @ ${sn(d.stop)}${d.from ? ` (from ${sn(d.from)})` : ""} drive ${d.driveMin} min | ` +
        (d.items.length ? d.items.map((x) => `${tn(x.thing)} [${x.kind},${x.slot},${x.minutes}m${k.things[x.thing]?.iconic ? ",iconic" : ""}${k.things[x.thing]?.effort ? "," + k.things[x.thing]!.effort : ""}]`).join("; ") : "(nothing planned)") + "\n";
    }
  });
  if (r.diagnostics.length) md += `\ndiagnostics: ${JSON.stringify(r.diagnostics.slice(0, 8))}\n`;
}
const A = (who: Who, tiles: string[], nights: number, month: number | null, extra: Partial<Answers> = {}, ages?: number[]): Answers =>
  ({ who, ages: ages ?? AGES[who], tiles, nights, month, start: null, ...extra });

describe("panel dump", () => {
  it("dumps", () => {
    const yala = Object.values(k.things).find((t) => /yala/i.test(t.name) && t.live)?.id ?? "yala";
    md = `# Panel outputs (raw planTrips results)\nYala thing id used: ${yala}\n`;
    const S: [string, Answers][] = [
      ["S01 first-timers 10N Jan", A("couple", [], 10, 0)],
      ["S02 first-timers 10N Jul", A("couple", [], 10, 6)],
      ["S03 first-timers 14N Jan", A("couple", [], 14, 0)],
      ["S04 first-timers 14N Jul", A("couple", [], 14, 6)],
      ["S05 couple beach-only 7N Jun", A("couple", ["beach"], 7, 5)],
      ["S06 family 4yo wildlife+beach 12N Aug", A("family", ["wild", "beach"], 12, 7, {}, [38, 36, 4])],
      ["S07 teens adventure 8N Apr", A("family", ["adv"], 8, 3, {}, [45, 43, 16, 14])],
      ["S08 slow 68/66 hist+tea 10N Feb", A("slow", ["hist", "tea"], 10, 1)],
      ["S09 honeymoon beach+tea 9N Dec", A("honeymoon", ["beach", "tea"], 9, 11)],
      ["S10 solo surf 8N Jul", A("solo", ["beach", "adv"], 8, 6, { chips: ["surf"] })],
      ["S11 ayurveda 14N Mar", A("couple", ["ayur"], 14, 2)],
      ["S12 3 nights Nov", A("couple", ["beach"], 3, 10)],
      ["S13 35 nights Feb", A("couple", [], 35, 1)],
      ["S14 Dec 28 arrival 7N start 2026-12-28", { ...A("couple", ["beach", "hist"], 7, null), start: "2026-12-28" }],
      ["S15 Coastal Living 21N Jan", A("couple", ["coastal"], 21, 0)],
      ["S16 must-do Yala Sep 10N", A("couple", ["wild"], 10, 8, { mustDo: [yala] })],
      ["S17 friends adventure+beach 9N Mar early flight", A("friends", ["adv", "beach"], 9, 2, { earlyFlight: true })],
      ["S18 family teens 'been before' hist 10N Aug", A("family", ["hist", "wild"], 10, 7, { been: true }, [45, 44, 15, 13])],
    ];
    for (const [t, a] of S) dump(t, a);
    // benchmark answers for 6 of 31 ready trips, with the ready trip's days
    const pick = [0, 5, 10, 16, 22, 28].map((i) => trips[i]).filter(Boolean);
    for (const t of pick) {
      const honey = !t.main && (t.goodFor ?? []).some((g) => g.for === "honeymoon");
      const who: Who = honey ? "honeymoon" : GROUP[t.whoFor[0]] ?? "couple";
      const a: Answers = { who, ages: AGES[who], tiles: t.main ? [t.main] : [], nights: Math.max(3, t.nights), month: t.season?.great[0] ?? null, start: null };
      md += `\n\n# READY TRIP ${t.slug} (nights ${t.nights}, main ${t.main}, whoFor ${t.whoFor}, season ${JSON.stringify(t.season)})\n`;
      t.days.forEach((d, i) => { md += `- R-Day ${i + 1} ${d.dayLabel} | ${d.placeText} | effort ${d.effort ?? "-"} | included: ${d.included.map(tn).join("; ")} | optional: ${d.addOns.map(tn).join("; ")}\n`; });
      dump(`BENCH ${t.slug}`, a);
    }
    writeFileSync(OUT, md);
  }, 600_000);
  it("things", () => {
    const rows = Object.values(k.things).filter((t) => t.live).map((t) => `${t.id}|${t.name}|stop=${t.stop}|drive=${t.driveStop}:${t.driveMinutes}|min=${t.minutes}|minAge=${t.minAge}|eff=${t.effort}|offer=${t.offer}|iconic=${t.iconic}|pop=${t.popularity}|months=${JSON.stringify(t.months)}|tags=${Object.keys(t.tags).join(",")}`);
    writeFileSync(OUT.replace("panel-outputs.md", "things.txt"), rows.join("\n"));
    const ss = Object.values(k.stops).map((t) => `${t.id}|${t.name}|${t.kind}|coast=${t.coast}|min=${t.minNights}|ideal=${t.idealNights}|max=${t.maxNights}|months=${JSON.stringify(Object.fromEntries(Object.entries(t.months).map(([m, v]) => [m, v.closed ? "X" : v.score])))}`);
    writeFileSync(OUT.replace("panel-outputs.md", "stops.txt"), ss.join("\n"));
  });
});
