"use client";
import { useState } from "react";

const TYPICAL: [string, boolean][] = [["Gem shop stop, 45 min", true], ["Kandy temple, 20 min, with 60 others", false], ['"Free" spice garden tour', true], ["Lunch at the tour buffet", false], ["Hotel by 4 pm", false]];
const OURS = ["Swim at Ravana Falls", "Kandy temple at opening, before the buses", "Tea at Lipton's Seat viewpoint", "Rice and curry at a roadside home", "Sunset at Nine Arches Bridge"];

/** "One day, two ways": a typical tour vs. with us (compare with "a typical tour", never a company name). */
export function CompareDay() {
  const [ours, setOurs] = useState(true);
  const list = ours ? OURS.map((t) => [t, false] as [string, boolean]) : TYPICAL;
  return (
    <div className="rounded-[28px] bg-card p-5">
      <div className="flex items-center justify-between gap-3"><b className="text-lead font-semibold">One day, two ways</b>
        <div role="group" aria-label="Compare" className="flex rounded-full bg-page p-1">
          {[["Typical tour", false], ["With us", true]].map(([l, v]) => <button key={String(l)} type="button" aria-pressed={ours === v} onClick={() => setOurs(v as boolean)} className={`min-h-[44px] rounded-full px-4 font-medium ${ours === v ? "bg-ink text-white" : ""}`}>{l}</button>)}
        </div>
      </div>
      <p className="mt-3 text-small text-mute">Day 3 · sample</p>
      <ul className="mt-2 grid gap-2">{list.map(([t, c]) => <li key={t} className="rounded-2xl bg-page px-4 py-3">{c ? <><b className="font-semibold text-clay">Commission stop: </b><s>{t}</s></> : t}</li>)}</ul>
      <p className="mt-3 text-small text-mute">A sample day, Kandy to Ella. Crossed out: stops where someone earns a commission.</p>
    </div>
  );
}
