// WP2-05 part 3 (audit B): the search's evidence is kept as records (`PlanResult.tries`), and the result check's rule
// evidenceTries fails a flag the records do not show: a stop said to be tried alone with no uncut search for it alone, a
// stop said to fit that no found or shown trip stays at, a first-tile search said to be checked when one was cut.
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/data/db";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { planTrips, type PlanResult } from "../plan";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { forGuest } from "../serve/serve";
import { RESULT, type SearchEvidence } from "../validate/result";
import { oldAirportDrive } from "../testing/airport-drive";

// built with the 3 h airport days (testing/airport-drive.ts; WP3 fix 6)
oldAirportDrive();

let k: Knowledge;
beforeAll(async () => {
  k = await loadKnowledge(await getDb());
}, 120_000);

const rule = RESULT.find((r) => r.id === "evidenceTries")!;
const check = (a: Answers, r: PlanResult, ev: SearchEvidence = r.evidence, tries = r.tries) =>
  rule.check(r.options, 0, k, guestOf({ ...toProfile({ ...a, nights: null }), nights: r.options[0].itinerary.totalNights }), ev, { ...r, tries });

// from the golden answers: Arugam Bay is tried alone at 3 nights and no trip stays there; Wilpattu, a 21-night trip whose
// first-tile search was cut
const ALONE: Answers = { who: "couple", ages: [35, 33], tiles: ["hist"], include: ["kalpitiya", "arugam"], nights: 3, month: 0, start: null };
const FIRST: Answers = { who: "slow", ages: [68, 66], tiles: ["wild"], nights: 21, month: 10, start: null };

describe("WP2-05 part 3: search evidence as records (audit B)", () => {
  it("B: the rule is in the result check", () => {
    expect(RESULT.map((r) => r.id)).toContain("evidenceTries");
  });

  it("B: a stop tried alone has its record: a search for it alone at the asked nights, not cut, that found no trip there", () => {
    const r = planTrips(ALONE, k);
    expect(r.evidence.alone).toContain("arugam");
    expect(r.tries).toContainEqual({ of: "asked", keep: ["arugam"], nights: 3, cut: false, stays: [] });
    expect(check(ALONE, r)).toEqual([]);
  });

  it("B: a flag the records do not show fails (alone, fits)", () => {
    const r = planTrips(ALONE, k);
    const noAlone = r.tries.filter((t) => !(t.keep.length === 1 && t.keep[0] === "arugam"));
    expect(check(ALONE, r, r.evidence, noAlone)).toEqual([`alone [${r.evidence.alone.join(",")}], the records show [${r.evidence.alone.filter((s) => s !== "arugam").join(",")}]`]);
    const cut = r.tries.map((t) => (t.keep.length === 1 && t.keep[0] === "arugam" ? { ...t, cut: true } : t));
    expect(check(ALONE, r, r.evidence, cut)[0]).toMatch(/^alone \[/);
    const atOther = r.tries.map((t) => (t.keep.length === 1 && t.keep[0] === "arugam" ? { ...t, nights: 7 } : t));
    expect(check(ALONE, r, r.evidence, atOther)[0]).toMatch(/^alone \[/);
    expect(check(ALONE, r, { ...r.evidence, fits: [...r.evidence.fits, "arugam"].sort() })[0]).toMatch(/^fits \[/);
  });

  it("B review: an option the final check drops later does not change the evidence (the shown stays are a record)", () => {
    const r = planTrips(ALONE, k);
    expect(r.options.length).toBeGreaterThan(1);
    expect(r.tries.filter((t) => t.of === "shown")).toHaveLength(1);
    // the rule reads the records, not the options in hand: with only Best match left it still passes
    expect(rule.check(r.options.slice(0, 1), 0, k, guestOf({ ...toProfile({ ...ALONE, nights: null }), nights: 3 }), r.evidence, r)).toEqual([]);
    const noShown = r.tries.filter((t) => t.of !== "shown");
    expect(check(ALONE, r, r.evidence, noShown).some((x) => x.startsWith("fits ["))).toBe(r.evidence.fits.length > 0);
  });

  it("B: firstChecked must be what the first-tile searches show", () => {
    const r = planTrips(FIRST, k);
    expect(r.evidence.firstChecked).toBe(false);
    expect(r.tries.some((t) => t.of === "firstTile" && t.cut)).toBe(true);
    expect(check(FIRST, r)).toEqual([]);
    expect(check(FIRST, r, { ...r.evidence, firstChecked: true })).toEqual(["firstChecked true, the records show false"]);
  });

  it("B: the records stay on the server (forGuest)", () => {
    expect("tries" in forGuest(planTrips(ALONE, k))).toBe(false);
  });
});
