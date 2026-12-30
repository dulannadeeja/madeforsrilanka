import "server-only";
// Kotiya's own checks for "Make it yours" (switchover S4c): the published knowledge (what guests see) and the hard
// rules, so an added extra never makes a day too long or breaks its time line (Dulan 2026-12-14: a long day only on an
// airport day). The same rule as Kotiya's repair step (repair.ts).
import type { Itinerary } from "@/lib/kotiya/types";
import type { Db } from "@/lib/kotiya/knowledge/load";
import { loadPublishedKnowledge } from "@/lib/kotiya/knowledge/publish";
import { plannable } from "@/lib/kotiya/knowledge/types";
import { guestOf, toProfile, type Answers } from "@/lib/kotiya/profile/profile";
import { slotDay } from "@/lib/kotiya/schedule/slot-day";
import { loadData } from "@/lib/kotiya/schedule/load";
import { validate } from "@/lib/kotiya/validate/validate";
import type { Fits, Slot } from "./plan-changes";

export type PlanChecks = { fits: Fits; slot: Slot } | null;

/** The checks for this saved plan's trip with the guest's added nights (`base`), or null when nothing is published. */
export async function planChecks(db: Db, answers: Answers) {
  const k = await loadPublishedKnowledge(db);
  // offered only while it is a live thing Kotiya plans (a hidden or removed thing is not sold again); a link that
  // already has it (a sent plan, a held price) keeps it while a day can take it
  const live = (id: string) => !!k?.things[id] && plannable(k.things[id]);
  if (!k) return { live, forTrip: (): PlanChecks => null };
  const data = loadData(k);
  return { live, forTrip: (base: Itinerary): PlanChecks => {
    const g = guestOf({ ...toProfile(answers), nights: base.totalNights });
    const was = new Set(validate(base, k, g).map((v) => v.rule + "@" + v.at));
    return {
      fits: (it) => validate(it, k, g).every((v) => was.has(v.rule + "@" + v.at)),
      slot: (day) => slotDay(day, k, data),
    };
  } };
}
