import type { SayRule } from "@/i18n/say";

/** The booking rules shown above "I agree" (decisions.md: deposit and cancellation). The same words on Book and the basket checkout. */
export function bookingRules(o: { payInFull: boolean; trip: boolean; own: boolean; dep: number }, say: SayRule): string[] {
  if (o.payInFull) return [say("full1"), say("full2"), say("full3")];
  return [say("dep", { dep: o.dep }), say("refund"), say("late"), say("move"), ...(o.trip && !o.own ? [say("hotels")] : []), ...(o.own ? [say("own")] : []), say("insurance")];
}
