// The trip page's "Build your own trip with Kotiya" link (switchover S7c, Dulan 2026-12-30): Kotiya 2.0 gets what the guest
// likes about this trip (its main feeling, their group, hotel level and month), never its nights or its route.
import type { Plan } from "./plan";

/** The planner's group for the guest's numbers; 2 adults say nothing (a couple or a honeymoon: the planner asks). */
export function whoOf(adults: number, kids: number): string | null {
  if (kids > 0) return "families";
  if (adults === 1) return "solo";
  return adults >= 3 ? "friends" : null;
}

export function kotiyaLink(mainFeel: string | null, p: Pick<Plan, "adults" | "kids" | "level" | "mon">): string {
  const q = new URLSearchParams();
  if (mainFeel) q.set("feel", mainFeel);
  const who = whoOf(p.adults, p.kids.length);
  if (who) q.set("who", who);
  if (p.mon !== undefined) q.set("mon", String(p.mon));
  q.set("level", p.level);
  return `/plan?${q.toString()}`;
}
