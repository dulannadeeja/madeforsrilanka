/** The booking rules shown above "I agree" (decisions.md: deposit and cancellation). The same words on Book and the basket checkout. */
export function bookingRules(o: { payInFull: boolean; trip: boolean; own: boolean; dep: number }): string[] {
  if (o.payInFull) return ["Paid in full now.", "Free cancellation until 24 hours before.", "We confirm within 24 hours on WhatsApp."];
  return [`${o.dep}% deposit now; the rest when you arrive.`, "Full refund if you cancel 30 or more days before, minus payment fees.", "15–29 days before: half the deposit is kept. Under 15 days, or not showing up: the deposit is kept.",
    "Move your dates once, free: until 30 days before, to a date within 12 months (price differences apply).", ...(o.trip && !o.own ? ["We confirm every hotel within 24 hours. If one is full: one of the same level, or a full refund."] : []),
    ...(o.own ? ["You book your hotels. Add them in My booking up to 14 days before you arrive."] : []), "Travel insurance is needed for every guest."];
}
