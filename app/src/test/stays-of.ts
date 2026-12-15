import { dayLength, isDeparture, PLACE_WORDS } from "@/lib/trips/days";

/** Hotel stays in order, as the match engine reads them (`paceOf`): a day "A to B" sleeps in B's stop (Minneriya and Dambulla sleep at Sigiriya); the drive to the airport has no night. */
export function staysOf(days: { dayLabel: string; placeText: string }[]) {
  const out: [string, number][] = [];
  let last = "airport";
  for (const d of days) {
    if (isDeparture(d)) continue;
    const p = d.placeText.split(" to "), place = PLACE_WORDS.find((x) => p[p.length - 1].includes(x[0]))?.[1] ?? last;
    last = place;
    const prev = out[out.length - 1];
    if (prev && prev[0] === place) prev[1] += dayLength(d.dayLabel); else out.push([place, dayLength(d.dayLabel)]);
  }
  return out;
}
