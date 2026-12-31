// One list of every rule, hard and soft, with its version (plan 2026-12-17 phase 3, task 2). The hash changes when any
// rule's text, kind, source or value changes, so a change without a new RULES_VERSION fails registry.test.ts (S08-20,
// S10-15).
import { HARD } from "../validate/rules";
import { RESULT } from "../validate/result";
import { dataVersion } from "../version";
import { BASES_PREFERRED, SOFT } from "./soft";
import { SIGNALS } from "../rank/objectives";

export { ALGO_VERSION, RULES_VERSION } from "../version";

export const REGISTRY = {
  hard: HARD.map(({ id, kind, says, decided, ref }) => ({ id, kind, says, decided, ref })),
  // the result rules: records that point at the other shown options (audit G, 2026-12-28)
  result: RESULT.map(({ id, kind, says, decided, ref }) => ({ id, kind, says, decided, ref })),
  soft: SOFT,
  bases: BASES_PREFERRED,
  // the objective registry: each score signal and its one owner (WP2-06)
  signals: SIGNALS,
};

export const registryHash = (): string => dataVersion(REGISTRY);
