/**
 * Kotiya, the trip planner (website/kotiya-plan.md; the mockup's kSteps, kTrip, kND, kDoAll, kPrice; Dulan 2026-11-28 to 2026-12-01).
 * A few taps → one ready trip, set to the guest's nights, with things to add and the exact price.
 */
import { priceTrip, type HotelLevel, type PriceSettings, type ExperiencePrice } from "@/lib/pricing";

export type Who = "friends" | "couple" | "family" | "slow" | "solo";
export type Feel = "wild" | "calm" | "rom" | "soc" | "adv" | "loc";
export type Answers = {
  who?: Who; hm?: 0 | 1; kids?: string; ages?: "u5" | "5-12" | "teen" | "mix"; size?: number; ssize?: number; mob?: 0 | 1;
  mon?: number | "none"; len?: number | "help"; hol?: number; feel?: Feel[]; ayur?: boolean; do?: string[]; level?: HotelLevel;
};
export type Step = "who" | "hm" | "kids" | "ages" | "size" | "ssize" | "mob" | "mon" | "len" | "hol" | "feel" | "do" | "level";
export type PlannerTrip = { slug: string; name: string; nights: number; maxShort: number; stops: string; included: string[]; adds: string[]; hard: string[]; treatment: { label: string; perPersonUsd: number } | null };
export type PlannerThing = { id: string; name: string; kids: boolean; effort: string | null; feelings: string[]; months: number[] | null; offNote: string | null; image: string | null; timeText: string | null };

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "Help me choose": the whole holiday with flights → nights in Sri Lanka (1–2 days kept for flights). */
export const HOLIDAYS: [string, number][] = [["About 1 week", 5], ["About 10 days", 7], ["About 2 weeks", 10], ["About 3 weeks", 19], ["4 weeks or more", 28]];
export const FEELS: [Feel, string, string, string][] = [["wild", "Wild", "Leopards, elephants", "yala-main"], ["calm", "Calm", "Tea hills, quiet sand", "hero_tea_estate"],
  ["rom", "Romantic", "Sunsets for two", "galle-main"], ["soc", "Social", "Beach nights, cooking", "mirissa-main"], ["adv", "Adventurous", "4×4, waterfalls", "suv"], ["loc", "Real local", "Villages, homestays", "kandy-main"]];
/** Feelings → the tags on things to do. */
const FEEL_TAGS: Record<Feel, string[]> = { wild: ["wild"], calm: ["calm"], rom: ["rom"], soc: ["beach"], adv: ["adv"], loc: ["loc", "hist"] };
export const MAIN_STEPS: Step[] = ["who", "mon", "len", "feel", "do", "level"];

export function steps(a: Answers): Step[] {
  const st: Step[] = ["who"];
  if (a.who === "couple") st.push("hm");
  if (a.who === "family") st.push("kids", "ages");
  if (a.who === "friends") st.push("size");
  if (a.who === "slow") st.push("ssize");
  st.push("mob", "mon", "len");
  if (a.len === "help") st.push("hol");
  st.push("feel", "do", "level");
  return st;
}
export const nextStep = (a: Answers) => steps(a).find((s) => a[s] === undefined) ?? null;
export const stepNumber = (a: Answers): [number, number] => { const st = steps(a); return [Math.min(st.filter((s) => a[s] !== undefined).length + 1, st.length), st.length]; };
export const nights = (a: Answers): number | null => (a.len === "help" ? (a.hol !== undefined ? HOLIDAYS[a.hol][1] : null) : a.len ?? null);

export function people(a: Answers): [number, number] {
  if (a.who === "solo") return [1, 0];
  if (a.who === "family") return a.kids ? (a.kids.split(",").map(Number) as [number, number]) : [2, 1];
  if (a.who === "friends" && a.size) return [a.size, 0];
  if (a.who === "slow") return [a.ssize || 2, 0];
  return [2, 0];
}
/** Children's ages from the answer (sample ages for the price). */
export function childAges(a: Answers) {
  const base = ({ u5: [4], "5-12": [8], teen: [14], mix: [5, 12] } as const)[a.ages ?? "5-12"] ?? [8];
  return Array.from({ length: people(a)[1] }, (_, i) => base[i % base.length]);
}

/** One trip per pattern (Dulan, 2026-11-30): month first, then who, then feeling. */
export function chooseTrip(a: Answers, trips: Record<string, PlannerTrip>): PlannerTrip {
  const n = nights(a), by = (s: string) => trips[s];
  if (!n) return by("the-classic");
  const F = a.feel ?? [], m = a.mon, sum = typeof m === "number" && m >= 4 && m <= 8, xmas = m === 11;
  const want: string[] = [];
  if (a.ayur && n >= 21) want.push("winter-sun"); else if (a.ayur && !sum && n >= 8 && n <= 16) want.push("culture-calm");
  if (!sum && F.includes("wild") && n >= 8 && n <= 13 && ["solo", "couple", "friends"].includes(a.who ?? "") && a.hm !== 1) want.push("wildlife-birds");
  if (xmas && n >= 9 && n <= 15) want.push("christmas");
  if (sum) {
    if (a.hm === 1) want.push("summer-honeymoon"); else if (a.who === "family") want.push("summer-family");
    else if (a.who === "friends" && F.includes("adv")) want.push("surf-chill"); else want.push(n <= 9 ? "green-season-east" : "summer-island");
  } else {
    if (a.hm === 1) want.push(n <= 6 ? "beach-romance" : "honeymoon"); else if (a.who === "family") want.push("family-island");
    else if (a.who === "slow") want.push(n >= 21 ? "winter-sun" : n <= 5 ? "tea-hills-trains" : "slow-gentle");
    else if (a.who === "friends" && F.includes("adv")) want.push("surf-chill"); else if (F.includes("wild") && n <= 6) want.push("wildlife-whales");
    else if (a.who === "couple" && F.includes("rom") && n <= 5) want.push("beach-romance");
  }
  for (const w of want) { const t = by(w); if (t && Math.abs(t.nights - n) <= 5) return t; }
  const core = (sum ? ["green-season-east", "summer-island", "summer-family"] : ["the-classic", "deep-dive", "full-island", "grand-island", "winter-sun"]).map(by).filter(Boolean);
  return core.reduce((x, y) => (Math.abs(y.nights - n) < Math.abs(x.nights - n) ? y : x));
}

/** Nights to add (beach nights at the end) or take off, to meet the guest's nights. */
export function nightsDelta(a: Answers, t: PlannerTrip) {
  const n = nights(a);
  if (!n) return 0;
  const d = n - t.nights;
  return d >= 0 ? Math.min(14, d) : -Math.min(-d, t.maxShort);
}

export const isOff = (x: PlannerThing, mon: Answers["mon"]) => typeof mon === "number" && !!x.months && !x.months.includes(mon);

/** "Anything you'd love to do?": things this trip can add that suit the group and month; Kotiya's picks match the feeling. */
export function thingsFor(a: Answers, t: PlannerTrip, things: Record<string, PlannerThing>) {
  const ch = people(a)[1], tags = (a.feel ?? []).flatMap((f) => FEEL_TAGS[f] ?? []);
  const score = (x: PlannerThing) => x.feelings.filter((f) => tags.includes(f)).length;
  const easyOnly = a.who === "slow" || a.mob === 1;
  const list = [...new Set(t.adds)].map((id) => things[id]).filter((x): x is PlannerThing => !!x && (!ch || x.kids) && !isOff(x, a.mon) && !(easyOnly && x.effort !== "Easy"));
  const sorted = list.map((x, i) => ({ x, i, s: score(x) })).sort((p, q) => q.s - p.s || p.i - q.i).map((r) => r.x);
  return { list: sorted, included: [...new Set(t.included)].map((id) => things[id]).filter(Boolean), good: sorted.filter((x) => score(x) > 0).slice(0, 2).map((x) => x.id) };
}

/** The price of the chosen trip with every answer applied (the price engine's priceTrip). */
export function planPrice(a: Answers, t: PlannerTrip, s: PriceSettings, prices: Record<string, ExperiencePrice>) {
  const [ad] = people(a), nd = nightsDelta(a, t);
  return priceTrip({ adults: ad, childAges: childAges(a), level: a.level ?? "Boutique", beachNights: Math.max(0, nd), shorterBy: Math.max(0, -nd),
    honeymoon: a.hm === 1, ayurvedaAddon: !!a.ayur && !t.treatment, treatment: t.treatment, addOnIds: a.do ?? [] }, t.nights, s, prices);
}

/** The answers as a trip-page link (/trips/<trip>?…), so "See my full trip" opens the trip set up for the guest. */
export function planQuery(a: Answers, t: PlannerTrip) {
  const [ad] = people(a), ages = childAges(a), nd = nightsDelta(a, t), q = new URLSearchParams({ adults: String(ad), level: a.level ?? "Boutique" });
  if (ages.length) q.set("ages", ages.join(","));
  if (nd) q.set("nd", String(nd));
  if (a.hm === 1) q.set("hm", "1");
  if (a.mob === 1) q.set("mob", "1");
  if (a.ayur && !t.treatment) q.set("ayx", "1");
  if (a.do?.length) q.set("adds", a.do.join(","));
  return q;
}
