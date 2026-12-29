// The fixed answer grids used to measure Kotiya 2.0 changes (WP1 audits and gates, 2026-12-28/29; moved into the repo in Phase A).
// Each grid is a pure function of the knowledge: the same data gives the same answers in the same order.
//   766    the main grid: 6 groups x 12 feeling sets x 8 months, + a Tea / Local life block, + 10 edge cases
//   must   639 must-do answers (one or two must-dos, Ayurveda without its tile, a must-do with asked stops)
//   sweep  300 random answers from a fixed seed (asked stops, must-dos, chips)
//   bd     336 month-boundary answers: Wildlife, a closing must-do, arrivals 25, 28, 31 of each month, 7 and 14 nights
//   bd2    288 month-boundary answers: History, Tea, Beaches or Local life first, 7 and 10 nights
//   chips  280 chip answers (7 chips x 3 feelings x 3 months x 2 groups x 2 nights, + month-crossing starts)
//   pairs  360 stand-in pairs (two must-dos where one is the other's stand-in) x 2 feelings x 3 nights x 12 months
import type { Knowledge } from "../knowledge/types";
import type { Answers } from "../profile/profile";

type Who = [Answers["who"], number[]];
const WHO: Who[] = [["couple", [35, 33]], ["family", [40, 38, 10, 7]], ["slow", [68, 66]], ["friends", [28, 29, 30]], ["honeymoon", [30, 29]], ["solo", [30]]];
const couple = (o: Partial<Answers>): Answers => ({ who: "couple", ages: [35, 33], tiles: ["hist"], nights: 7, month: 0, start: null, ...o });

function main(): Answers[] {
  const tiles = [["hist"], ["wild"], ["beach"], ["tea"], ["adv"], ["loc"], ["ayur"], ["coastal"], ["hist", "wild", "beach"], ["tea", "adv"], ["wild", "beach"], []];
  const nights = [3, 5, 7, 8, 10, 12, 14, 18, 21];
  const out: Answers[] = [];
  let i = 0;
  for (const month of [0, 2, 4, 6, 7, 8, 10, 11]) for (const t of tiles) for (const [who, ages] of WHO) out.push({ who, ages, tiles: t, nights: nights[i++ % nights.length], month, start: null });
  let j = 0;
  for (const t of [["tea"], ["tea", "adv"], ["hist", "tea"], ["loc"], ["wild", "tea"]]) for (const [who, ages] of WHO) for (const n of [7, 10, 12]) for (const month of [0, 7]) {
    out.push({ who, ages, tiles: t, nights: n, month, start: null, chips: j++ % 2 ? ["train"] : [] });
  }
  out.push(
    couple({ nights: 3, include: ["kalpitiya", "arugam"] }),
    couple({ nights: 5, month: 5, include: ["kalpitiya", "arugam", "kitulgala"] }),
    couple({ nights: 35, month: 5, mustDo: ["delft-nainativu-islands", "arugam-bay-surf", "yala", "adams-peak"] }),
    couple({ nights: 3, mustDo: ["delft-nainativu-islands", "arugam-bay-surf", "yala", "adams-peak"] }),
    couple({ nights: 35, tiles: ["hist", "wild", "beach"] }),
    couple({ nights: 35, tiles: [], month: null }),
    couple({ nights: null, include: ["arugam", "kalpitiya"] }),
    { who: "family", ages: [35, 33, 1], tiles: ["adv"], nights: 3, month: 5, start: null, needs: ["easy"], chips: ["surf", "train", "snorkel"] },
    couple({ nights: 21, include: ["trinco", "pasikudah", "arugam", "wilpattu"] }),
    couple({ nights: 22, month: 9, tiles: ["wild"] }),
  );
  return out;
}

function must(): Answers[] {
  const out: Answers[] = [];
  const MUST = ["adams-peak", "whales", "yala", "sigiriya", "arugam-bay-surf", "pigeon-island-snorkel", "minneriya", "wilpattu-leopard-safari", "ayurveda"];
  for (const m of MUST) for (const tiles of [["hist"], ["wild"], ["tea"], ["beach"], ["loc", "beach"], []]) for (const nights of [3, 4, 5, 7, 10]) for (const month of [1, 7]) {
    out.push(couple({ tiles, mustDo: [m], nights, month }));
  }
  for (const [who, ages] of WHO) for (const tiles of [["beach"], ["tea"], ["hist", "ayur"], ["ayur"]]) for (const nights of [5, 7, 12]) out.push({ who, ages, tiles, nights, month: 0, start: null, mustDo: ["ayurveda"] });
  for (const tiles of [["hist"], ["wild"], ["tea"]]) for (const nights of [4, 5, 7]) {
    out.push(couple({ tiles, nights, month: 1, mustDo: ["adams-peak", "whales"] }));
    out.push(couple({ tiles, nights, month: 1, mustDo: ["whales"], include: ["kalpitiya"] }));
    out.push(couple({ tiles, nights, month: 1, mustDo: ["adams-peak"], include: ["arugam", "galle"] }));
  }
  return out;
}

function sweep(k: Knowledge): Answers[] {
  let s = 12345;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const pick = <T,>(xs: T[]) => xs[Math.floor(rnd() * xs.length)];
  const some = <T,>(xs: T[], max: number) => { const n = Math.floor(rnd() * (max + 1)); const c = [...xs]; const o: T[] = []; for (let i = 0; i < n && c.length; i++) o.push(c.splice(Math.floor(rnd() * c.length), 1)[0]); return o; };
  const TILES = ["wild", "beach", "hist", "tea", "adv", "loc", "ayur", "coastal"];
  const STOPS = ["kandy", "yala", "galle", "arugam", "trinco", "sigiriya", "ella", "jaffna", "mirissa", "nuwara-eliya", "bentota", "habarana"].filter((x) => k.stops[x]);
  const MUST = ["wilpattu-leopard-safari", "yala", "whales", "sigiriya", "ayurveda", "minneriya", "arugam-bay-surf", "pigeon-island-snorkel"].filter((x) => k.things[x]);
  const CHIPS = ["surf", "train", "diving", "birds", "whales", "trek"];
  const W: Who[] = [["couple", [35, 33]], ["family", [40, 38, 8]], ["family", [40, 38, 14]], ["slow", [70, 68]], ["solo", [28]], ["friends", [25, 26, 27]]];
  const out: Answers[] = [];
  for (let i = 0; i < 300; i++) {
    const [who, ages] = pick(W);
    out.push({ who, ages, tiles: some(TILES, 3), nights: pick([3, 4, 5, 6, 7, 8, 10, 12, 14, 17, 21]), month: pick([0, 3, 5, 6, 9, 10, 11, null as unknown as number]), start: null,
      include: rnd() < 0.5 ? some(STOPS, 3) : [], mustDo: rnd() < 0.4 ? some(MUST, 2) : [], chips: rnd() < 0.3 ? some(CHIPS, 2) : [] });
  }
  return out;
}

/** A start date in 2027: the day, or the month's last day when it is shorter. */
const startOn = (month: number, day: number) => {
  const last = new Date(Date.UTC(2027, month + 1, 0)).getUTCDate();
  return `2027-${String(month + 1).padStart(2, "0")}-${String(Math.min(day, last)).padStart(2, "0")}`;
};
const BD_MUST = ["yala", "wilpattu-leopard-safari", "minneriya", "whales"];
function bd(): Answers[] {
  const out: Answers[] = [];
  for (const m of BD_MUST) for (let month = 0; month < 12; month++) for (const day of [25, 28, 31]) for (const nights of [7, 14]) {
    out.push(couple({ tiles: ["wild"], nights, month, start: startOn(month, day), mustDo: [m] }));
  }
  return out;
}
function bd2(): Answers[] {
  const TT = ["hist", "tea", "beach", "loc"];
  const out: Answers[] = [];
  let j = 0;
  for (const m of BD_MUST) for (let month = 0; month < 12; month++) for (const day of [25, 28, 31]) for (const nights of [7, 10]) {
    j++;
    out.push(couple({ tiles: [TT[j % 4]], nights, month, start: startOn(month, day), mustDo: [m] }));
  }
  return out;
}

function chips(): Answers[] {
  const CH = ["birds", "surf", "train", "snorkel", "north", "ramayana", "diving"];
  const FAM: Who[] = [["couple", [35, 33]], ["family", [40, 38, 6, 4]]];
  const out: Answers[] = [];
  for (const c of CH) for (const tiles of [["beach"], ["hist"], ["wild"]]) for (const month of [0, 5, 9]) for (const [who, ages] of FAM) for (const nights of [5, 10]) {
    out.push({ who, ages, tiles, nights, month, start: null, chips: [c] });
  }
  for (const c of CH) for (const start of ["2027-04-27", "2027-09-27"]) for (const [who, ages] of FAM) {
    out.push({ who, ages, tiles: ["beach"], nights: 7, month: Number(start.slice(5, 7)) - 1, start, chips: [c] });
  }
  return out;
}

function pairs(): Answers[] {
  const out: Answers[] = [];
  for (const mustDo of [["udawalawe", "yala"], ["hurulu", "minneriya"], ["kaudulla", "minneriya"], ["hurulu", "kaudulla", "minneriya"], ["kitulgala-canyoning", "rafting"]]) {
    for (const tiles of [["wild"], ["adv"]]) for (const nights of [5, 7, 10]) for (let month = 0; month < 12; month++) out.push(couple({ tiles, nights, month, mustDo }));
  }
  return out;
}

export const GRIDS: Record<string, (k: Knowledge) => Answers[]> = { "766": main, must, sweep, bd, bd2, chips, pairs };
