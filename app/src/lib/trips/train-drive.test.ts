import { describe, expect, it } from "vitest";
import D from "@/db/seed/mockup-data.json";
import { dayDrive, type LatLng, type Leg } from "./days";

// The train day shows only the drive to Nanu Oya, near Nuwara Eliya (the train replaces the rest; Dulan, 2026-12-11 and 2026-12-13).
const legs: Record<string, Leg> = {};
for (const [k, v] of Object.entries(D.LEGS as Record<string, number[]>)) legs[k] = { km: v[0], minutes: v[1] };
const coords = { ...D.PLL, ...D.PLLX } as unknown as Record<string, LatLng | null>;

describe("train day: the road part only", () => {
  it("Kandy to Ella by train: the drive is Kandy to Nanu Oya (Nuwara Eliya), not the Kandy–Ella road", () => {
    const d = dayDrive("kandy", "ella", ["tea", "train"], legs, coords);
    expect(d.train).toBe(true);
    expect(d.leg).toEqual(legs["kandy|nuwara"] ?? legs["nuwara|kandy"]);
    expect(d.leg!.minutes).toBeLessThan((legs["kandy|ella"] ?? legs["ella|kandy"]).minutes);
  });
  it("from Nuwara Eliya: no drive, only the train", () => expect(dayDrive("nuwara", "ella", ["train"], legs, coords)).toEqual({ leg: null, train: true }));
  it("no train (or the train removed): the normal road", () => {
    expect(dayDrive("kandy", "ella", ["tea"], legs, coords)).toEqual({ leg: legs["kandy|ella"] ?? legs["ella|kandy"], train: false });
    expect(dayDrive("ella", "ella", ["train"], legs, coords)).toEqual({ leg: null, train: false });
  });
});
