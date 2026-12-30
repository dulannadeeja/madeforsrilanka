/**
 * The trip page's rules table (the rules clean-up, Dulan 2026-12-14; trimmed to the trip page's numbers when Kotiya 1 was
 * deleted, switchover S8, Dulan 2026-12-30). Each number has a plain name, what it does, and who decided it when
 * (decisions.md has the full lines). Code reads `RULES.<name>.value` where it uses it, never a copy. `says` is written from
 * the value, so the words never disagree with the number. `setRules` changes values while the site runs (for the admin
 * screen, later); `resetRules` puts back the values below.
 */
type Rule<T> = { value: T; readonly says: string; readonly decided: string };
const r = <T,>(value: T, says: (v: T) => string, decided: string): Rule<T> => {
  const rule: Rule<T> = { value, decided, get says() { return says(rule.value); } };
  return rule;
};

export const RULES = {
  // --- Extra nights on a ready trip page (lib/trips/plan.ts, days.ts, DayList.tsx) ---
  addedPerStop: r(3, (v) => `At most ${v} nights added at one stop.`, "Dulan, 2026-12-06"),
  beachStay: r(6, (v) => `At most ${v} nights in one beach hotel.`, "Dulan, 2026-12-11"),
};

export type RuleName = keyof typeof RULES;
type Values = { [K in RuleName]: (typeof RULES)[K]["value"] };
const DEFAULTS = structuredClone(Object.fromEntries(Object.entries(RULES).map(([k, v]) => [k, v.value]))) as Values;

/** Change rule values while the site runs (the admin screen, later). An unknown name is an error, so a typo never passes quietly. */
export function setRules(values: Partial<Values>) {
  for (const [k, v] of Object.entries(values)) {
    if (!(k in RULES)) throw new Error(`Unknown Kotiya rule "${k}"`);
    (RULES[k as RuleName] as Rule<unknown>).value = structuredClone(v);
  }
}
/** Put every rule back to the value in this file (tests use it after setRules). */
export const resetRules = () => setRules(structuredClone(DEFAULTS));
