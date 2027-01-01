// The base trips of the corruption suite (WP1-10; plan research/kotiya-2/wp0/05-plan.md §2 "Corruption", R12.04, audit A14).
// Each is a real, checked trip: a planner answer for fixed answers, or a ready trip. They are saved as JSON next to this file so
// the suite is fast and does not move when the planner changes; `UPDATE_CORRUPT=1` writes them again from these answers.
import type { Answers } from "../../profile/profile";
import type { Itinerary } from "../../types";
import type { Guest } from "../rules";

export type BaseSpec =
  | { id: string; what: string; made: "planner"; answers: Answers }
  | { id: string; what: string; made: "ready"; trip: string; month: number };

export type BaseFixture = {
  id: string;
  what: string;
  made: "planner" | "ready";
  answers?: Answers;
  trip?: string;
  guest: Guest;
  // violations the base already has ("rule at"); none may have any (Kotiya 1, whose ready-trip cases were listed, was deleted in switchover S8)
  known: string[];
  itinerary: Itinerary;
};

const couple: Pick<Answers, "who" | "ages" | "start"> = { who: "couple", ages: [35, 33], start: null };

export const BASES: BaseSpec[] = [
  { id: "n3", what: "couple, history, 3 nights, January", made: "planner", answers: { ...couple, tiles: ["hist"], nights: 3, month: 0 } },
  { id: "n7", what: "couple, history, 7 nights, January", made: "planner", answers: { ...couple, tiles: ["hist"], nights: 7, month: 0 } },
  {
    id: "n14", what: "couple, history + wildlife + beach, 14 nights, January, early flight", made: "planner",
    answers: { ...couple, tiles: ["hist", "wild", "beach"], nights: 14, month: 0, earlyFlight: true },
  },
  { id: "train", what: "friends, tea, 8 nights, January: Kandy -> Ella with the train", made: "planner", answers: { who: "friends", ages: [28, 29, 30], tiles: ["tea"], nights: 8, month: 0, start: null } },
  {
    // children of 8 and 7 since the whale trip starts at 7 (WP3 fix 8; were 6 and 4)
    id: "family", what: "family with children of 8 and 7, beach, 10 nights, January, must-dos whales + Sigiriya (a free day)", made: "planner",
    answers: { who: "family", ages: [40, 38, 8, 7], tiles: ["beach"], nights: 10, month: 0, start: null, mustDo: ["whales", "sigiriya"] },
  },
  {
    id: "nofit", what: "couple, beach, 3 nights, must-dos Sigiriya + Yala that do not fit (typed records)", made: "planner",
    answers: { ...couple, tiles: ["beach"], nights: 3, month: 0, mustDo: ["sigiriya", "yala"] },
  },
  {
    id: "needs", what: "couple 60 + 62, history, 9 nights from 25 July 2027, easy walking, must-do Sigiriya (too hard), Kandy asked, Ella excluded, surf chip", made: "planner",
    answers: { who: "couple", ages: [60, 62], tiles: ["hist"], nights: 9, month: 6, start: "2027-07-25", needs: ["easy"], mustDo: ["sigiriya"], include: ["kandy"], exclude: ["ella"], chips: ["surf"] },
  },
  {
    id: "swap", what: "couple, wildlife, 8 nights, January, must-do Minneriya (closed): done as Hurulu (a typed substitution)", made: "planner",
    answers: { ...couple, tiles: ["wild"], nights: 8, month: 0, mustDo: ["minneriya"] },
  },
  {
    id: "kids", what: "family with a child of 6, wildlife, 8 nights, January, must-do Ella Rock (not for kids: a typed record)", made: "planner",
    answers: { who: "family", ages: [40, 38, 6], tiles: ["wild"], nights: 8, month: 0, start: null, mustDo: ["ella-rock"] },
  },
  { id: "ready", what: "ready trip The Classic, first plan, January", made: "ready", trip: "the-classic", month: 0 },
];
