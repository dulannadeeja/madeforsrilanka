import { describe, expect, it } from "vitest";
import { dataVersion, itineraryId } from "./version";
import type { Itinerary } from "./types";

const base: Omit<Itinerary, "id"> = {
  source: { kind: "built", skeleton: "hill-and-coast" },
  name: "Slow Green Hills",
  plainLine: "Tea hills, then the south coast.",
  start: "2027-02-10",
  month: 2,
  totalNights: 3,
  stays: [
    { stop: "kandy", nights: 2, transport: "driver", hotel: null },
    { stop: "ella", nights: 1, transport: "driver", hotel: null },
  ],
  days: [
    {
      n: 1,
      stop: "kandy",
      from: null,
      driveMin: 0,
      items: [{ thing: "temple", slot: "morning", minutes: 90, kind: "included" }],
    },
  ],
  provisional: [],
  substitutions: [],
  unresolved: [],
  rulesVersion: "2.0.0",
  dataVersion: "abc",
  algoVersion: "2.0.0",
  revision: 0,
  ops: [],
};

describe("dataVersion", () => {
  it("ignores object key order", () => {
    expect(dataVersion({ b: 1, a: [2, 1] })).toBe(dataVersion({ a: [2, 1], b: 1 }));
  });
  it("is 12 hex characters", () => {
    expect(dataVersion({ a: 1 })).toMatch(/^[0-9a-f]{12}$/);
  });
  it("keeps array order", () => {
    expect(dataVersion({ a: [1, 2] })).not.toBe(dataVersion({ a: [2, 1] }));
  });
});

describe("itineraryId", () => {
  it("is the same when only the name differs", () => {
    expect(itineraryId(base)).toBe(
      itineraryId({ ...base, name: "Another name", plainLine: "Other line." } as Omit<Itinerary, "id">),
    );
  });
  it("changes when the stays change", () => {
    const other = { ...base, stays: [{ ...base.stays[0], nights: 3 }, base.stays[1]] };
    expect(itineraryId(other)).not.toBe(itineraryId(base));
  });
});
