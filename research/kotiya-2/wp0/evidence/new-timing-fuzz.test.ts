// NEW: worst-case timing hunt. A fixed-seed generator (LCG, seed 7) draws complex answers; each call must finish in 5 s (S12-16
// complex limit). Prints the 8 slowest.
import { expect, it } from "vitest";
import { planTrips } from "@/lib/kotiya/plan";
import type { Answers } from "@/lib/kotiya/profile/profile";
import { WHO, knowledge } from "./helpers";

it("worst-case timing over 150 seeded complex answers", async () => {
  const k = await knowledge();
  let s = 7;
  const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const stops = Object.keys(k.stops).filter((x) => x !== "airport");
  const things = Object.keys(k.things);
  const feel = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur", "coastal"];
  const rows: { ms: number; a: Answers; status: string; n: number }[] = [];
  for (let i = 0; i < 150; i++) {
    const [who, ages] = pick(WHO);
    const a: Answers = {
      who, ages, tiles: [...new Set([pick(feel), pick(feel)])].slice(0, 1 + Math.floor(rnd() * 2)),
      nights: rnd() < 0.15 ? null : 3 + Math.floor(rnd() * 33), month: rnd() < 0.1 ? null : Math.floor(rnd() * 12), start: null,
      include: rnd() < 0.5 ? [pick(stops), pick(stops)] : [], exclude: rnd() < 0.4 ? [pick(stops), pick(stops), pick(stops)] : [],
      mustDo: rnd() < 0.5 ? [pick(things), pick(things)] : [], chips: rnd() < 0.3 ? [pick(["surf", "train", "snorkel", "birds"])] : [],
      earlyFlight: rnd() < 0.3, needs: rnd() < 0.2 ? ["easy"] : [],
    };
    a.include = [...new Set(a.include)].filter((x) => !a.exclude!.includes(x));
    const t0 = performance.now();
    let status = "threw";
    let n = 0;
    try { const r = planTrips(a, k); status = r.status; n = r.options.length; } catch (e) { status = "threw " + (e as Error).message; }
    rows.push({ ms: Math.round(performance.now() - t0), a, status, n });
  }
  rows.sort((x, y) => y.ms - x.ms);
  for (const r of rows.slice(0, 8)) console.log(`SLOW | ${r.ms} ms | ${r.status} | ${r.n} opts | ${JSON.stringify(r.a)}`);
  const ms = rows.map((r) => r.ms).sort((x, y) => x - y);
  console.log(`STATS | n=${ms.length} median ${ms[Math.floor(ms.length / 2)]} p95 ${ms[Math.floor(ms.length * 0.95)]} max ${ms[ms.length - 1]}`);
  console.log(`STATUS | ${JSON.stringify(rows.reduce((a: Record<string, number>, r) => ((a[r.status.slice(0, 20)] = (a[r.status.slice(0, 20)] ?? 0) + 1), a), {}))}`);
  expect(rows[0].ms).toBeLessThan(5000);
}, 1_800_000);
