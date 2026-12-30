// Extensions E2c (switchover plan §5; decisions.md 2026-12-30): every ready trip with each extension, in every month,
// passes Kotiya 2.0's checker as well as the trip alone does. extParts leaves out what would not pass.
import { beforeAll, describe, expect, it } from "vitest";
import { getCatalog } from "@/lib/data/catalog";
import { getDb } from "@/lib/data/db";
import { getTripDetail, type TripDetail } from "@/lib/data/trip";
import { derive, firstPlan } from "@/lib/trips/plan";
import type { ExtPick } from "@/lib/trips/extensions";
import { loadKnowledge } from "../knowledge/load";
import type { Knowledge } from "../knowledge/types";
import { fromReadyTrip } from "../adapters/ready-trip";
import { guestOf, toProfile } from "../profile/profile";
import { validate } from "./validate";

let K: Knowledge;
beforeAll(async () => { K = await loadKnowledge(await getDb()); }, 120_000);

// wellness too: a link cannot ask for it until E3, but its stays must already pass
const SETS: ExtPick[][] = [
  [{ kind: "wild", nights: 3 }], [{ kind: "hill", nights: 4 }], [{ kind: "well", nights: 7 }], [{ kind: "coast", nights: 14 }],
  [{ kind: "wild", nights: 2 }, { kind: "coast", nights: 6 }], [{ kind: "hill", nights: 2 }, { kind: "coast", nights: 3 }],
];

describe("every trip with each extension, in every month, through the checker (E2c)", () => {
  it("no rule fails with the extension that passes without it", async () => {
    const c = await getCatalog(), bad: string[] = [];
    let joined = 0;
    for (const slug of c.trips.map((t) => t.slug).filter((s) => !c.redirects[s])) {
      const td = (await getTripDetail(slug)) as TripDetail;
      for (const r of td.routes) for (let m = 0; m < 12; m++) {
        const g = (nights: number) => guestOf({ ...toProfile({ who: "couple", ages: [30, 30], tiles: [], nights: null, month: m, start: null }), nights });
        const p0 = { ...firstPlan(td), variant: r.variant, mon: m };
        // the trip alone, and with the same beach nights, is what an extension is compared with
        const was = [0, 3].map((nd) => { const b = fromReadyTrip(td, { ...p0, nd }, m, K); return new Set(validate(b, K, g(b.totalNights)).map((v) => v.rule)); });
        // with beach nights too (money review: the beach after an extension stay)
        for (const [ext, nd] of SETS.flatMap((e) => [[e, 0], [e, 3]] as const)) {
          const p = { ...p0, ext, nd };
          if (!derive(td, p).ext.length) continue;
          const it = fromReadyTrip(td, p, m, K);
          const now = validate(it, K, g(it.totalNights)).filter((v) => !was[nd ? 1 : 0].has(v.rule));
          joined++;
          if (now.length) bad.push(`${slug}/${r.variant} month ${m} ${ext.map((x) => x.kind).join("+")} nd ${nd}: ${now.map((v) => `${v.rule} ${v.at}`).join(", ")}`);
        }
      }
    }
    expect(bad).toEqual([]);
    expect(joined).toBeGreaterThan(1000);
  }, 600_000);
});
