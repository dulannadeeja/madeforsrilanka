// The canonical digest of one plan (Phase A test infrastructure, Dulan 2026-12-29, "Make improvements all mentioned in earlier
// report"): what the guest would see and what the checker says, with no clock, work count or version in it, so the same code and
// data give the same digest byte for byte. Used by the golden test (golden/*.test.ts) and the grid scripts (scripts/kotiya-grids/).
import type { Knowledge } from "../knowledge/types";
import type { PlanResult } from "../plan";
import { guestOf, toProfile, type Answers } from "../profile/profile";
import { validateResult } from "../validate/result";
import { validate } from "../validate/validate";

const line = (r: { key: string; params: Record<string, string | number> }) => `${r.key} ${stable(r.params)}`;

export type OptionDigest = {
  role: string;
  name: string;
  nights: number;
  stays: string[]; // "stop:nights"
  days: string[]; // "n from>stop drive[ train]: thing@slot, ..."
  reasons: string[];
  label: string | null; // keeps / longer
  provisional: string[];
  substitutions: string[]; // "ref>replacedBy reason"
  unresolved: string[]; // "kind ref reason [via x] [other y]"
  checker: string[]; // "rule at": hard rules at the option's own nights (empty for a good trip)
};
export type Digest = {
  status: string;
  nights: number;
  asked: number | null;
  closest: string | null;
  conflicts: string[];
  truncation: string[];
  searchComplete: boolean;
  evidence: unknown;
  gate: string[]; // result rules: "option rule at"
  options: OptionDigest[];
};

/** The digest of one result. Throws nothing: a planner error is a digest with status "error: …". */
export function digest(a: Answers, r: PlanResult, k: Knowledge): Digest {
  const g = (n: number) => guestOf({ ...toProfile({ ...a, nights: null }), nights: n });
  const options = r.options.map((o): OptionDigest => {
    const it = o.itinerary;
    return {
      role: o.role,
      name: `${it.name} | ${it.plainLine}`,
      nights: it.totalNights,
      stays: it.stays.map((s) => `${s.stop}:${s.nights}`),
      days: it.days.map((d) => `${d.n} ${d.from ?? "-"}>${d.stop} ${d.driveMin}${d.trainMin != null ? ` train ${d.trainMin}` : ""}: ${d.items.map((i) => `${i.thing}@${i.slot}`).join(", ")}`),
      reasons: o.reasons.map(line),
      label: o.keeps ? line(o.keeps) : o.longer ? line(o.longer) : null,
      provisional: [...it.provisional],
      substitutions: it.substitutions.map((s) => `${s.ref}>${s.replacedBy} ${s.reason}`),
      unresolved: it.unresolved.map((u) => `${u.kind} ${u.ref} ${u.reason}${u.via ? ` via ${u.via}` : ""}${u.other ? ` other ${u.other}` : ""}`),
      checker: validate(it, k, g(it.totalNights)).map((v) => `${v.rule} ${v.at}`),
    };
  });
  const gate = r.options.length ? validateResult(r.options, k, g(r.options[0].itinerary.totalNights), r.evidence, r).map((v) => `${v.option} ${v.rule} ${v.at}`) : [];
  return {
    status: r.status, nights: r.nights, asked: r.asked, closest: r.closest ? line(r.closest) : null, conflicts: r.conflicts.map(line),
    truncation: [...r.truncation], searchComplete: r.searchComplete, evidence: r.evidence, gate, options,
  };
}

/** JSON with every object's keys sorted (arrays keep their order): the same value always gives the same text. */
export function stable(x: unknown): string {
  return JSON.stringify(sortKeys(x));
}
export function sortKeys(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(sortKeys);
  if (x && typeof x === "object") return Object.fromEntries(Object.keys(x).sort().map((k) => [k, sortKeys((x as Record<string, unknown>)[k])]));
  return x;
}
/** The key of an answer set in a digest file: its stable JSON. */
export const answerKey = (a: Answers) => stable(a);

/** The first fields that differ between two values, as "path: before -> after" (for a readable test failure). */
export function diffFields(x: unknown, y: unknown, max = 6, path = "", out: string[] = []): string[] {
  if (out.length >= max || stable(x) === stable(y)) return out;
  if (x && y && typeof x === "object" && typeof y === "object" && Array.isArray(x) === Array.isArray(y)) {
    const xo = x as Record<string, unknown>, yo = y as Record<string, unknown>;
    for (const k of [...new Set([...Object.keys(xo), ...Object.keys(yo)])]) diffFields(xo[k], yo[k], max, `${path}${Array.isArray(x) ? `[${k}]` : `.${k}`}`, out);
    return out;
  }
  const cut = (v: unknown) => { const s = JSON.stringify(v) ?? "undefined"; return s.length > 160 ? `${s.slice(0, 160)}…` : s; };
  out.push(`${path || "."}: ${cut(x)} -> ${cut(y)}`);
  return out;
}
