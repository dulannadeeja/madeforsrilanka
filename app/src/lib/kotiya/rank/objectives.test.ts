// WP2-06: one owner per score signal. A signal read by a part or multiplier that neither owns it nor is listed as a
// deliberate second reader fails; so does a signal nobody reads, or a reader with no signal.
import { describe, expect, it } from "vitest";
import { SIGNALS, type Reader } from "./objectives";
import { READS } from "./score";

describe("WP2-06: the objective registry", () => {
  it("every signal is known once and has an owner", () => {
    const ids = SIGNALS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("a signal is read only by its owner and its listed second readers (each with who decided)", () => {
    for (const [reader, signals] of Object.entries(READS) as [Reader, string[]][])
      for (const id of signals) {
        const s = SIGNALS.find((x) => x.id === id);
        expect(s, `${reader} reads unknown signal ${id}`).toBeDefined();
        const ok = s!.owner === reader || (s!.alsoReadBy ?? []).some((x) => x.reader === reader && x.decided.length > 0);
        expect(ok, `${id} is read by ${reader}, which neither owns it nor is listed`).toBe(true);
      }
  });

  it("every signal is read by its owner and by each listed second reader; no reader is idle", () => {
    for (const s of SIGNALS) {
      expect(READS[s.owner], `${s.owner} owns ${s.id} but does not read it`).toContain(s.id);
      for (const x of s.alsoReadBy ?? []) expect(READS[x.reader]).toContain(s.id);
    }
    for (const [reader, signals] of Object.entries(READS)) expect(signals.length, reader).toBeGreaterThan(0);
  });

  it("the one deliberate double read today: the first tile's share in interest and firstTileLead (Dulan 2026-12-31)", () => {
    const twice = SIGNALS.filter((s) => (s.alsoReadBy ?? []).length);
    expect(twice.map((s) => [s.id, s.owner, ...(s.alsoReadBy ?? []).map((x) => x.reader)])).toEqual([
      ["tileShare", "interest", "firstTileLead"],
    ]);
  });

  it("a reader that reads another owner's signal without a listing fails (the check itself)", () => {
    const reads = { ...READS, pace: [...READS.pace, "detourMinutes"] };
    const bad = Object.entries(reads).flatMap(([r, ids]) =>
      ids.filter((id) => {
        const s = SIGNALS.find((x) => x.id === id)!;
        return s.owner !== r && !(s.alsoReadBy ?? []).some((x) => x.reader === r);
      }),
    );
    expect(bad).toEqual(["detourMinutes"]);
  });
});
