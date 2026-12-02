"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { TripDetail } from "@/lib/data/trip";
import { derive, planFromQuery, type Plan } from "@/lib/trips/plan";
export * from "@/lib/trips/plan";

const noSubscribe = () => () => {};

/** The trip as the guest changes it: days, stays and the price, all from one plan. It starts from the page link (Kotiya) when there is one. */
export function usePlan(t: TripDetail) {
  const search = useSyncExternalStore(noSubscribe, () => location.search, () => "");
  const start = useMemo(() => planFromQuery(t, search), [t, search]);
  const [edits, setEdits] = useState<Plan | null>(null);
  const plan = edits ?? start;
  const setPlan = (f: Plan | ((x: Plan) => Plan)) => setEdits((x) => (typeof f === "function" ? f(x ?? start) : f));
  const set = (p: Partial<Plan>) => setPlan((x) => ({ ...x, ...p }));
  const v = useMemo(() => derive(t, plan), [t, plan]);
  return { plan, set, setPlan, ...v };
}

