// "Additional investigation targets" of the historical audit, one test each.
import { describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { toProfile, guestOf } from "@/lib/kotiya/profile/profile";
import { validate } from "@/lib/kotiya/validate/validate";
import { candidateRoutes, nearThings } from "@/lib/kotiya/routing/routes";
import { base, clone, grid, knowledge } from "./helpers";

const stayStops = (r: ReturnType<typeof planTrips>) => r.options[0]?.itinerary.stays.map((s) => s.stop) ?? [];
const thingsOf = (r: ReturnType<typeof planTrips>) => new Set(r.options.flatMap((o) => o.itinerary.days.flatMap((d) => d.items.map((i) => i.thing))));

describe("T1 plan.ts: first-tile filter runs before keepsAll (a must-do can lose to the first tile)", () => {
  it("a must-do the trip could keep is not dropped only because of the first-tile stop", async () => {
    const k = await knowledge();
    const hits: string[] = [];
    for (const m of ["whales", "arugam-bay-surf", "pigeon-island-snorkel", "hikkaduwa-snorkel", "weligama-surf", "yala", "adams-peak", "sigiriya"]) for (const tile of ["hist", "wild", "tea", "beach"]) for (const nights of [3, 4, 5]) for (const month of [1, 7]) {
      const r1 = planTrips(base({ tiles: [tile], mustDo: [m], nights, month }), k);
      const lost = r1.conflicts.some((c) => c.key === "mustDoMissing");
      if (!lost) continue;
      const r2 = planTrips(base({ tiles: [], mustDo: [m], nights, month }), k);
      if (r2.options.length && !r2.conflicts.some((c) => c.key === "mustDoMissing") && r2.nights === nights)
        hits.push(`must-do ${m}, first tile ${tile}, ${nights}N m${month}: with the tile -> ${r1.status}, conflicts ${JSON.stringify(r1.conflicts.map((c) => c.key))}, stays ${stayStops(r1)}; without a tile -> kept, stays ${stayStops(r2)}`);
    }
    console.log(`T1 | ${hits.length} cases\n` + hits.slice(0, 8).join("\n"));
    expect(hits).toEqual([]);
  }, 900_000);
});

describe("T2 plan.ts: the fallback drops every asked stop, not only the one that does not fit", () => {
  it("include [sigiriya, X] where X cannot fit: sigiriya alone fits, so it is kept", async () => {
    const k = await knowledge();
    const rows: string[] = [];
    let bad = 0;
    for (const [nights, x] of [[3, "arugam"], [4, "kalpitiya"], [7, "atlantis"], [5, "atlantis"]] as [number, string][]) {
      const alone = planTrips(base({ nights, include: ["sigiriya"] }), k);
      const both = planTrips(base({ nights, include: ["sigiriya", x] }), k);
      const aloneOk = stayStops(alone).includes("sigiriya");
      const bothKeeps = stayStops(both).includes("sigiriya");
      rows.push(`${nights}N include [sigiriya, ${x}]: alone sigiriya kept=${aloneOk}; together status ${both.status}, conflicts ${JSON.stringify(both.conflicts.map((c) => `${c.key}:${c.params.stop ?? ""}`))}, best stays ${stayStops(both)}, nights ${both.nights}`);
      if (aloneOk && both.conflicts.some((c) => c.key === "includeMissing" && c.params.stop === (k.stops[x]?.name ?? x)) && !bothKeeps) bad++;
    }
    console.log("T2 |\n" + rows.join("\n"));
    expect(bad).toBe(0);
  }, 300_000);
});

describe("T4 plan.ts: overall status vs the Best match", () => {
  it("status 'exact' never comes with a Best match that is provisional", async () => {
    const k = await knowledge();
    const hits: string[] = [];
    for (const a of grid(160).map((x) => ({ ...x, chips: ["train"] }))) {
      const r = planTrips(a, k);
      const b = r.options[0];
      if (r.status === "exact" && b && b.itinerary.provisional.length) hits.push(`${a.who} ${JSON.stringify(a.tiles)} ${a.nights}N m${a.month}: status exact, best provisional ${JSON.stringify(b.itinerary.provisional)}; clean option: ${r.options.find((o) => !o.itinerary.provisional.length)?.role}`);
    }
    console.log(`T4 | ${hits.length}\n` + hits.slice(0, 6).join("\n"));
    expect(hits).toEqual([]);
  }, 900_000);
});

describe("T5 rules.ts: unknown effort passes 'Easy walking'", () => {
  it("a thing with no effort value is rejected for a guest who needs easy walking", async () => {
    const k = await knowledge();
    const a = base({ tiles: ["hist"], nights: 7, month: 0, needs: ["easy"] });
    const r = planTrips(a, k);
    const it0 = r.options[0].itinerary;
    const kk = clone(k);
    const id = it0.days.flatMap((d) => d.items).find((i) => i.kind !== "free")!.thing;
    kk.things[id].effort = null;
    const v = validate(it0, kk, guestOf({ ...toProfile(a), nights: 7 }));
    console.log(`T5 | ${id} effort -> null; violations ${JSON.stringify(v)}; plannable things with effort null in real data: ${Object.values(k.things).filter((t) => t.effort == null).length}`);
    expect(v.some((x) => x.rule === "noHardClimbs")).toBe(true);
  }, 120_000);
});

describe("T6 rules.ts: an excluded stop only blocks nights there", () => {
  it("exclude sigiriya: no thing at Sigiriya is planned either", async () => {
    const k = await knowledge();
    const r = planTrips(base({ tiles: ["hist"], nights: 7, month: 0, exclude: ["sigiriya"] }), k);
    const at = [...thingsOf(r)].filter((id) => k.things[id]?.stop === "sigiriya" || k.things[id]?.driveStop === "sigiriya");
    console.log(`T6 | stays ${r.options.map((o) => o.itinerary.stays.map((s) => s.stop).join(">")).join(" | ")}; things at the excluded stop: ${at.join(",")}`);
    expect(at).toEqual([]);
  }, 120_000);
});

describe("T7 days.ts: an Ayurveda must-do needs the Ayurveda tile", () => {
  it("a guest who asks for the Ayurveda treatment as a must-do gets it", async () => {
    const k = await knowledge();
    const r = planTrips(base({ tiles: ["beach"], nights: 7, month: 0, mustDo: ["ayurveda"] }), k);
    console.log(`T7 | status ${r.status}; conflicts ${JSON.stringify(r.conflicts)}; why ${JSON.stringify(r.options[0]?.itinerary.provisional)}`);
    expect(thingsOf(r).has("ayurveda")).toBe(true);
  }, 120_000);
});

describe("T8 days.ts / rules.ts: two variants of one parent (siblings)", () => {
  it("two variants of the same main thing are not both in a trip", async () => {
    const k = await knowledge();
    const a = base({ tiles: ["hist"], nights: 7, month: 0 });
    const it0 = planTrips(a, k).options[0].itinerary;
    const ids = it0.days.flatMap((d) => d.items).filter((i) => i.kind !== "free").map((i) => i.thing);
    const kk = clone(k);
    // make two planned things variants of one (unplanned) main thing
    kk.things[ids[0]].parent = "some-main-thing";
    kk.things[ids[1]].parent = "some-main-thing";
    const v = validate(it0, kk, guestOf({ ...toProfile(a), nights: 7 }));
    console.log(`T8 | ${ids[0]} and ${ids[1]} both variants of one parent; violations ${JSON.stringify(v)}; things with a parent in real data: ${Object.values(k.things).filter((t) => t.parent).length}`);
    expect(v.some((x) => x.rule === "variantOnce")).toBe(true);
  }, 120_000);
});

describe("T9 routes.ts: nearThings ignores age and walking needs", () => {
  it("for a family with a 7-year-old, routing does not value things the child may not do", async () => {
    const k = await knowledge();
    const p = toProfile(base({ who: "family", ages: [40, 38, 7], tiles: ["adv"], nights: 7, month: 0 }));
    const near = nearThings(p, k);
    const notForKids = Object.entries(near).flatMap(([s, l]) => l.filter((x) => !k.things[x.id].kids && k.things[x.id].minAge == null).map((x) => `${s}:${x.id}`));
    console.log(`T9 | valued for routing though not for a 7-year-old: ${notForKids.join(", ")}`);
    expect(notForKids).toEqual([]);
  }, 120_000);
});

describe("T10 routes.ts: short routes are always 'in season'", () => {
  it("a 3-night beach trip in June on the south coast (monsoon) is not marked in season", async () => {
    const k = await knowledge();
    const p = { ...toProfile(base({ tiles: ["beach"], nights: 3, month: 5 })), nights: 3 };
    const routes = candidateRoutes(p, k).filter((r) => r.skeleton === "short:south-coast");
    const sc = Object.values(k.stops).filter((s) => s.region === "south-coast").map((s) => `${s.id}:${s.months[5]?.score}`);
    console.log(`T10 | short:south-coast routes ${routes.length}, inSeason ${[...new Set(routes.map((r) => r.inSeason))]}; south-coast June scores ${sc.join(",")}`);
    expect(routes.every((r) => !r.inSeason)).toBe(true);
  }, 120_000);
});
