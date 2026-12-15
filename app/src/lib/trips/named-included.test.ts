import { describe, expect, it } from "vitest";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { getPlannerData } from "@/lib/data/planner";
import { chipThings, type Special } from "@/lib/planner";
import { derive, firstPlan } from "./plan";

// The thing each trip is named for is included in its price (Dulan, 2026-12-12): its ticket cost is its sample "On your trip" price,
// the trip costs exactly that much more, and the guest can Remove it (back to the old price). Free ones (Ravana Falls, Seetha Amman) cost nothing.
const trip = async (slug: string) => (await getTripDetail(slug)) as TripDetail;
const NAMED: [string, string, { id: string; for2: number }[]][] = [
  ["wildlife-birds", "main", [{ id: "sinharaja", for2: 60 }, { id: "bundala", for2: 85 }]],
  ["kandy-perahera", "main", [{ id: "esala-perahera", for2: 170 }]],
  ["surf-chill", "w", [{ id: "weligama-surf", for2: 30 }]],
  ["surf-chill", "s", [{ id: "arugam-bay-surf", for2: 70 }]],
  ["ramayana-trail", "main", [{ id: "seetha-amman", for2: 0 }, { id: "ravana-falls", for2: 0 }]],
  ["grand-island", "main", [{ id: "anuradhapura", for2: 60 }]],
  ["culture-temples", "main", [{ id: "anuradhapura", for2: 60 }]], // the sacred city on Culture & Temples (Dulan, 2026-12-12)
  ["little-trackers", "main", [{ id: "kaudulla", for2: 95 }]], // Kaudulla elephants on Little Trackers (builder's call, 2026-12-12)
];

describe("the named thing is included in the price (Dulan, 2026-12-12)", () => {
  it("is on its day, not also an add-on, and not locked", async () => {
    for (const [slug, variant, things] of NAMED) {
      const t = await trip(slug), days = t.routes.find((r) => r.variant === variant)!.days;
      for (const { id } of things) {
        expect(days.some((d) => d.included.includes(id)), `${slug} ${id}`).toBe(true);
        expect(days.some((d) => d.addOns.includes(id)), `${slug} ${id} also an add-on`).toBe(false);
        expect(t.lockedTickets?.[id], id).toBeUndefined();
      }
    }
  }, 120_000);
  it("the tickets line has its 'On your trip' price for 2 adults, and Remove takes exactly that off", async () => {
    for (const [slug, variant, things] of NAMED) {
      const t = await trip(slug), p = { ...firstPlan(t), level: "Boutique" as const, variant }, v = derive(t, p);
      const tickets = (x: ReturnType<typeof derive>) => x.price.lines.find((l) => l.key === "tickets")?.amount ?? 0;
      const priced = things.filter((x) => x.for2 > 0), off = derive(t, { ...p, drop: priced.map((x) => x.id) });
      const sum = priced.reduce((a, x) => a + x.for2, 0);
      expect(tickets(v) - tickets(off), slug).toBe(sum);
      expect(v.price.total - off.price.total, slug).toBe(sum); // totals round up to 5 per line; these costs are whole fives
      for (const x of priced) { expect(t.tickets?.[x.id], x.id).toBeDefined(); expect(v.dropPrice(x.id), x.id).toBe(x.for2); }
      for (const x of things.filter((y) => y.for2 === 0)) expect(t.tickets?.[x.id], `${x.id} is free: nothing to remove`).toBeUndefined();
    }
  }, 120_000);
  it("children 6–11 pay the extra-person price; under 6 free (Wings & Wild: Sinharaja 30, Bundala 15 + the jeep 55 once)", async () => {
    const t = await trip("wildlife-birds"), p = { ...firstPlan(t), level: "Boutique" as const };
    const tk = (kids: number[], drop: string[] = []) => derive(t, { ...p, kids, drop }).price.lines.find((l) => l.key === "tickets")!.amount;
    expect(tk([8]) - tk([8], ["sinharaja", "bundala"])).toBe(3 * 30 + 3 * 15 + 55);
    expect(tk([4]) - tk([4], ["sinharaja", "bundala"])).toBe(60 + 85);
  }, 120_000);
  it("the planner's Ramayana chip now finds Ravana Falls on In the Footsteps of Sita; each specialist trip includes one of its chip's things", async () => {
    const D = await getPlannerData();
    expect(D.trips["ramayana-trail"].included).toContain("ravana-falls");
    for (const t of Object.values(D.trips)) if (t.chip) expect(chipThings(t.chip as Exclude<Special, "been">, D.things).some((id) => t.included.includes(id)), t.chip).toBe(true);
  }, 120_000);
});
