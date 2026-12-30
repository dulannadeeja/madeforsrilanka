// A10: validator gaps. Each case corrupts a real, checked trip (hist couple, 7 nights, January) in one way the checker should
// reject. Requirement: independent corrupted fixtures; reject missing/overlapping days, unknown legs, impossible structure.
import { beforeAll, describe, expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import { toProfile, guestOf } from "@/lib/kotiya/profile/profile";
import { validate } from "@/lib/kotiya/validate/validate";
import type { Knowledge } from "@/lib/kotiya/knowledge/types";
import type { Itinerary } from "@/lib/kotiya/types";
import { base, clone, knowledge } from "./helpers";

let k: Knowledge, good: Itinerary;
const a = base({ tiles: ["hist"], nights: 7, month: 0 });
const g = () => guestOf({ ...toProfile(a), nights: 7 });
beforeAll(async () => {
  k = await knowledge();
  good = planTrips(a, k).options[0].itinerary;
}, 120_000);

const check = (name: string, f: (it: Itinerary) => void, kk?: () => Knowledge) =>
  it(name, () => {
    const it0 = clone(good);
    f(it0);
    const raw = validate(it0, kk ? kk() : k, g());
    const fullLine = it0.provisional.find((x) => x.startsWith("__full__"));
    const known = fullLine ? (JSON.parse(fullLine.slice(8)) as { rule: string; at: string }[]).map((x) => x.rule + x.at) : [];
    const v = raw.filter((x) => !known.includes(x.rule + x.at));
    console.log(`A10 | ${name} | violations ${JSON.stringify(v)}`);
    expect(v.length).toBeGreaterThan(0);
  });

describe("A10 corrupted trips", () => {
  it("baseline trip passes", () => {
    console.log("A10 | baseline | " + JSON.stringify(good.stays) + " | " + good.days.map((d) => `${d.n}:${d.from}->${d.stop}[${d.items.map((i) => i.thing).join(",")}]`).join(" "));
    expect(validate(good, k, g())).toEqual([]);
  });
  check("a day is missing (7 nights, 7 days)", (it) => { it.days.splice(3, 1); });
  check("an extra day (7 nights, 9 days)", (it) => { it.days.splice(4, 0, { ...it.days[3], n: 99 }); });
  check("day numbers repeat (two day 3)", (it) => { it.days[3].n = 3; });
  check("teleport: day 4 starts in Kandy though night 3 was in Sigiriya", (it) => {
    const d = it.days.find((x) => x.n > 2 && x.from === x.stop && x.stop === "sigiriya")!;
    d.from = "kandy";
  });
  check("days go to Nuwara Eliya first, stays say Sigiriya first", (it) => {
    it.stays = [it.stays[0], it.stays[2], it.stays[1], it.stays[3]];
  });
  check("a stay of 0 nights at Ella that the days never visit", (it) => { it.stays.splice(2, 0, { stop: "ella", nights: 0, transport: "driver", hotel: null }); });
  check("the same thing twice on one day (Seetha Amman temple)", (it) => {
    const d = it.days.find((x) => x.items.some((i) => i.thing === "seetha-amman"))!;
    d.items.push({ thing: "seetha-amman", slot: "afternoon", minutes: 60, kind: "included" });
  });
  check("things planned on a protected free day", (it) => {
    const d = it.days.find((x) => x.stop === "sigiriya" && x.from === "sigiriya")!;
    d.items = [{ thing: "free", slot: "any", minutes: 0, kind: "free" }, ...d.items];
  });
  check("a Colombo thing planned on the departure day (the scheduler never plans one there)", (it) => {
    const inTrip = new Set(it.days.flatMap((d) => d.items.map((i) => i.thing)));
    const t = Object.values(k.things).find((x) => x.id === "colombo-tuk-tuk-tour" && !inTrip.has(x.id))!;
    console.log("A10 | airport things: " + Object.values(k.things).filter((x) => x.stop === "airport" || x.driveStop === "airport").map((x) => x.id + "/" + x.minutes).join(","));
    console.log("A10 | departure-day thing: " + t?.id);
    it.days[it.days.length - 1].items = [{ thing: t.id, slot: "morning", minutes: 90, kind: "included" }];
  });
  check("an east-coast thing (Pigeon Island snorkel, Trincomalee) on a Nuwara Eliya day", (it) => {
    const d = it.days.find((x) => x.stop === "nuwara" && x.from === "nuwara")!;
    d.items = [{ thing: "pigeon-island-snorkel", slot: "morning", minutes: 180, kind: "included" }];
  });
  check("unknown leg: train day Kandy->Ella when the Kandy-Nanu Oya leg is unknown (counted as 0 road)", (it) => {
    it.stays = [{ stop: "airport", nights: 1, transport: "driver", hotel: null }, { stop: "kandy", nights: 3, transport: "driver", hotel: null }, { stop: "ella", nights: 2, transport: "driver", hotel: null }, { stop: "airport", nights: 1, transport: "driver", hotel: null }];
    it.days = [
      { n: 1, stop: "airport", from: "airport", driveMin: 0, items: [] },
      { n: 2, stop: "kandy", from: "airport", driveMin: 0, items: [] },
      { n: 3, stop: "kandy", from: "kandy", driveMin: 0, items: [] },
      { n: 4, stop: "kandy", from: "kandy", driveMin: 0, items: [] },
      { n: 5, stop: "ella", from: "kandy", driveMin: 0, items: [{ thing: "train", slot: "morning", minutes: 210, kind: "included" }] },
      { n: 6, stop: "ella", from: "ella", driveMin: 0, items: [] },
      { n: 7, stop: "airport", from: "ella", driveMin: 0, items: [] },
      { n: 8, stop: "airport", from: "airport", driveMin: 0, items: [] },
    ];
    const full = validate(it, k, g());
    console.log("A10 | (same fixture with full knowledge) | violations " + JSON.stringify(full));
    // only the extra violation counts: remove those the full-knowledge fixture already has
    it.provisional = ["__full__" + JSON.stringify(full)];
  }, () => { const kk = clone(k); kk.legs = kk.legs.filter((l) => !([l.a, l.b].includes("kandy") && [l.a, l.b].includes("nuwara"))); return kk; });
  check("the stay's hotel names a hotel we do not know", (it) => { it.stays[1].hotel = "no-such-hotel"; });
  check("month field changed to 13", (it) => { it.month = 13; });
  check("driveMin written as 0 on a 340-minute move day", (it) => { for (const d of it.days) d.driveMin = 0; });
});
