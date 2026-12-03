import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import { findText } from "./find-text";

/**
 * Page text lives in messages/en.json, so a German copy (de.json) can come later (decisions.md 2026-12-03).
 * Files not moved yet are listed here. Each later step moves some files and takes them off the list.
 * A new .tsx file must use useTranslations / getTranslations from the start.
 */
const NOT_MOVED_YET = new Set([
  "src/app/basket/checkout/page.tsx",
  "src/app/basket/page.tsx",
  "src/app/book/page.tsx",
  "src/app/car-hire/page.tsx",
  "src/app/components/Showcase.tsx",
  "src/app/components/page.tsx",
  "src/app/crew/page.tsx",
  "src/app/my-booking/[ref]/page.tsx",
  "src/app/my-booking/[ref]/trip/page.tsx",
  "src/app/my-booking/page.tsx",
  "src/app/page.tsx",
  "src/app/pay/[ref]/page.tsx",
  "src/app/places/[id]/page.tsx",
  "src/app/places/page.tsx",
  "src/app/plan/page.tsx",
  "src/app/privacy/page.tsx",
  "src/app/safety/page.tsx",
  "src/app/terms/page.tsx",
  "src/app/things-to-do/[id]/page.tsx",
  "src/app/things-to-do/area/[slug]/page.tsx",
  "src/app/things-to-do/page.tsx",
  "src/app/trips/[slug]/page.tsx",
  "src/app/trips/page.tsx",
  "src/components/basket/BasketCheckout.tsx",
  "src/components/basket/BasketView.tsx",
  "src/components/booking/BookForm.tsx",
  "src/components/booking/ChargedInUsd.tsx",
  "src/components/booking/MyBookingForms.tsx",
  "src/components/booking/SendPlan.tsx",
  "src/components/crew/FleetCards.tsx",
  "src/components/hire/HirePlanner.tsx",
  "src/components/home/CompareDay.tsx",
  "src/components/home/DollarCalc.tsx",
  "src/components/home/DreamBoard.tsx",
  "src/components/home/HeroVideo.tsx",
  "src/components/home/Raptor.tsx",
  "src/components/home/RealTrips.tsx",
  "src/components/home/WhoComing.tsx",
  "src/components/planner/KotiyaContinue.tsx",
  "src/components/planner/Planner.tsx",
  "src/components/things/DayTripBox.tsx",
  "src/components/things/SeeAllTrips.tsx",
  "src/components/things/ThingCard.tsx",
  "src/components/things/ThingsBrowser.tsx",
  "src/components/trip/DayList.tsx",
  "src/components/trip/FullMap.tsx",
  "src/components/trip/MakeItYours.tsx",
  "src/components/trip/PhoneDetails.tsx",
  "src/components/trip/StopSheet.tsx",
  "src/components/trip/TripInfo.tsx",
  "src/components/trip/TripView.tsx",
  "src/components/trip/WhereYouStay.tsx",
  "src/components/trips/AllTrips.tsx",
  "src/components/trips/Compare.tsx",
  "src/components/trips/KotiyaBox.tsx",
  "src/components/trips/TripCard.tsx",
]);

const files = execSync("git ls-files -co --exclude-standard 'src/**/*.tsx'", { encoding: "utf8" }).trim().split("\n").filter(Boolean);

describe("page text lives in messages/en.json", () => {
  for (const f of files.filter((x) => !NOT_MOVED_YET.has(x))) {
    it(f, () => expect(findText(readFileSync(f, "utf8"), f), "Move this text to messages/en.json, or add i18n-ignore on a line that is not page text").toEqual([]));
  }
  it("the not-moved list holds only files that still have text", () => {
    const done = [...NOT_MOVED_YET].filter((f) => !files.includes(f) || !findText(readFileSync(f, "utf8"), f).length);
    expect(done, "Take these off NOT_MOVED_YET").toEqual([]);
  });
  it("finds text in tags, text attributes and sentence strings", () => {
    const hits = findText('const a = "Sending…"; const b = `See all ${n} trips`; const c = <p title="Show prices">Hi there <b>{x}</b> friend</p>; const d = "flex gap-2";');
    expect(hits.map((h) => h.text)).toEqual(["Sending…", "See all trips", "Show prices", "Hi there", "friend"]);
  });
  it("messages have no empty text", () => {
    const empty: string[] = [];
    const walk = (o: object, p: string) => Object.entries(o).forEach(([k, v]) => (typeof v === "string" ? !v.trim() && empty.push(p + k) : walk(v, p + k + ".")));
    walk(en, "");
    expect(empty).toEqual([]);
  });
});
