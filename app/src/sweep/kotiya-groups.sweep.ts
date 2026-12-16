/**
 * Layer D of the full Kotiya test (research/kotiya-testing/full-test-plan-2026-12-15.md): real-life groups, each with every planner answer.
 * The guest-panel expert writes the groups; this runs them. Not in `npm test`. In app/:
 *   GROUPS_IN=<groups.json> GROUPS_OUT=<dir> npx vitest run -c vitest.sweep.config.ts src/sweep/kotiya-groups
 * groups.json: [{ "id": "g01", "label": "Grandparents with two grandchildren aged 5-12", "answers": { ...planner Answers } }, ...]
 * Writes <dir>/groups-result.json and <dir>/groups-result.md: the trip, nights, nights line, stays and hotel changes, Hard days, long days,
 * the price for the group, "Also good", the "Anything special?" lines, the "Good to know" lines, and Kotiya = trip page = Book.
 */
import { it } from "vitest";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { alsoTrips, needsOf, nights, noClimb, people, whyTrip, type Answers } from "@/lib/planner";
import { quote } from "@/lib/booking/quote";
import EN from "../../messages/en.json";
import { chipLines, evaluate, loadCtx, monName, pageCheck, type GroupType } from "./full-lib";

const IN = process.env.GROUPS_IN, OUT = process.env.GROUPS_OUT ?? "groups-out";
type Group = { id: string; label?: string; answers: Answers };
const P = EN.Plan as unknown as Record<string, string> & { good: Record<string, string> };
const fill = (s: string, v: Record<string, string | number>) => s.replace(/<\/?\w+>/g, "").replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? `{${k}}`));
const hm = (m: number) => `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;

it("runs every real-life group through the planner", async () => {
  if (!IN) throw new Error("set GROUPS_IN to a JSON list of groups");
  const groups = JSON.parse(readFileSync(IN, "utf8")) as Group[], c = await loadCtx(), D = c.D, out: Record<string, unknown>[] = [];
  for (const g of groups) {
    const a = g.answers, gt: GroupType = { id: g.id, label: g.label ?? g.id, a: { who: a.who }, alt: null, young: a.ages ? a.ages !== "teen" : false };
    const r = evaluate(c, gt, a, { keepDo: a.do !== undefined }), full: Answers = { level: "Boutique", pace: [], ...a, do: r.doIds };
    const page = pageCheck(c, r), book = (await quote(`trip=${r.trip}&${r.q}`))?.total ?? null, why = whyTrip(full, D.trips, D.match);
    const also = alsoTrips(full, D.trips, D.match, D.things).map((t) => `${t.name} (${t.nights} nights)`), L = chipLines(c, full, r.t);
    const mt = c.M[r.trip], mon = full.mon, nd = needsOf(full);
    const good = [
      ...(nd.length ? [fill(P.good.told, { list: nd.join(", ") })] : []),
      ...(r.t.longest ? [fill(P.good.drive, { from: r.t.longest.from, to: r.t.longest.to, time: hm(r.t.longest.minutes) })] : []),
      ...(r.t.airport?.arrive || r.t.airport?.depart ? [`Airport drives: ${[r.t.airport.arrive ? `about ${hm(r.t.airport.arrive)} on arrival` : "", r.t.airport.depart ? `about ${hm(r.t.airport.depart)} at the end` : ""].filter(Boolean).join(" and ")}.`] : []),
      (nd.includes("vegan") ? "**" : "") + P.good.food, (nd.includes("pool") ? "**" : "") + P.good[`pool${full.level ?? "Boutique"}`] + " " + P.good.poolAsk, (nd.includes("stepfree") ? "**" : "") + P.good.stepfree,
    ];
    const notes = [
      ...(typeof mon === "number" && mt.season?.ok.includes(mon) ? [`${monName(mon)}: ${mt.season.okNote ?? P.okRain}.`] : []),
      ...(noClimb(full) && r.t.hardInc.length ? [P.noClimb] : []),
      `${r.stops - 1} hotel changes in ${r.nights} nights${r.ones * 2 > r.stops ? ". " + P.fewerMoves : ""}`,
      ...((full.who === "slow" || full.mob === 1) && !noClimb(full) && r.t.hard.length ? [fill(P.oneHard, { list: r.t.hard.join(", ") })] : []),
    ];
    const [adults, kids] = people(full);
    out.push({ id: g.id, label: g.label ?? "", answers: a, trip: r.trip, name: r.t.name, route: r.route, how: why.how, why: { tiles: why.tiles, month: why.month },
      asked: nights(full), nights: r.nights, ownNights: r.own, nightsNote: r.note, keep: r.k.keep ?? null, addedAt: r.k.xn, beachNights: r.k.nd, cut: r.k.cut,
      stops: r.stops, hotelChanges: r.stops - 1, oneNightStops: r.ones, hardDays: r.hard ? r.t.hard : [], longDays: r.long.days, people: { adults, kids },
      price: r.price, perPerson: r.per, pagePrice: page.price, bookPrice: book, sameEverywhere: r.price === page.price && r.price === book && r.nights === page.nights,
      ticked: r.doIds, also, chips: L, notes, goodToKnow: good, flags: r.flags, link: `/trips/${r.trip}?${r.q}` });
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/groups-result.json`, JSON.stringify(out, null, 1));
  const md = ["# Layer D: real-life groups through the planner", "", `${out.length} groups. Made by \`app/src/sweep/kotiya-groups.sweep.ts\` (no AI).`, "",
    "| Group | Trip | Nights (asked) | Hotel changes | Long days | Price for the group (USD) | Kotiya = page = Book | Flags |", "| --- | --- | --- | ---: | ---: | ---: | --- | --- |",
    ...out.map((x) => `| ${x.id} ${x.label} | ${x.name} | ${x.nights} (${x.asked}) ${x.nightsNote} | ${x.hotelChanges} | ${(x.longDays as string[]).length} | ${x.price} | ${x.sameEverywhere ? "yes" : `NO: ${x.price} / ${x.pagePrice} / ${x.bookPrice}`} | ${(x.flags as string[]).join(", ") || "-"} |`), ""];
  for (const x of out) md.push(`## ${x.id} ${x.label}`, "", "```json", JSON.stringify(x, null, 1), "```", "");
  writeFileSync(`${OUT}/groups-result.md`, md.join("\n") + "\n");
}, 600_000);
