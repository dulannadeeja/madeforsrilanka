"use client";
import Link from "next/link";
import { useState } from "react";
import { get } from "@/lib/pricing";
import { tripFacts } from "@/lib/trips/days";
import { Sheet } from "@/components/ui/Sheet";
import { Icon } from "@/components/ui/Icon";
import { TalkSheet } from "@/components/site/TalkToUs";
import { useTrip } from "./context";
import { FitBox, GuideBox, Included } from "./TripInfo";

const DET = [["inc", "What's included"], ["exp", "What to expect"], ["pick", "Pickup and drop-off"], ["acc", "Accessibility"], ["lang", "Languages"], ["canc", "Cancelling and changes"], ["help", "Help"]] as const;
const UL = ({ items }: { items: React.ReactNode[] }) => <ul className="grid list-disc gap-1 pl-5">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;

/** Phones only (tripadvisor-plan.md §2): a tap-to-open list of the trip details; computers show the sections open. */
export function PhoneDetails() {
  const { t, rows } = useTrip();
  const [open, setOpen] = useState<string | null>(null), [talk, setTalk] = useState(false);
  const dep = get(t.settings, "booking.deposit_percent");
  const body: Record<string, React.ReactNode> = {
    inc: <Included />, exp: <div className="grid gap-3"><FitBox /><GuideBox /></div>,
    pick: <UL items={["We meet you at the airport (Colombo, BIA) when you land, any time of day or night.", "We follow your flight. If it is late, we wait for free, up to 3 hours.", "Your driver-guide holds a sign with your name.", "On your last day, we drive you back to the airport in time for your flight.", "Flying on to another country? Tick “Flying on” and your last night is near the airport."]} />,
    acc: <UL items={["Tick “Easy walking” and we change every hard day to an easier choice.", `Hard days on this trip: ${tripFacts(rows, t.legs, t.coords).hard}.`, "The car or van can carry a folding wheelchair or walker.", "Tell us what you need. We plan around it."]} />,
    lang: <UL items={["Every driver-guide speaks good English.", "German-speaking driver-guides are few. Ask, and we confirm one before you pay."]} />,
    canc: <UL items={[`${dep}% deposit to book. The rest when you arrive.`, "Full refund if you cancel 30 or more days before, minus payment fees.", "15–29 days before: half the deposit is kept.", "Under 15 days, or not showing up: the deposit is kept.", "Move your dates once, free: until 30 days before, to a date within 12 months. Price differences apply.", "If we must cancel (flood, curfew, unsafe roads): full refund or a free date change.", "Change any day, even on the road."]} />,
    help: <UL items={["WhatsApp help 24/7 during your trip.", <button key="w" type="button" onClick={() => setTalk(true)} className="inline-flex min-h-[44px] items-center underline">Ask us on WhatsApp, email or a call back</button>, <Link key="s" href="/safety" className="inline-flex min-h-[44px] items-center underline">Safety and what if: our rules</Link>]} />,
  };
  const show = (k: string) => { setOpen(k); setTimeout(() => document.getElementById("dx-" + k)?.scrollIntoView({ block: "start" }), 50); };
  return (
    <section id="tdet" className="scroll-mt-40 sm:hidden">
      <h2 className="text-[24px] font-medium tracking-tight">Details</h2>
      <ul className="mt-2 rounded-[24px] bg-card px-5">
        {DET.map(([k, l]) => <li key={k} className="border-b border-line last:border-0"><button type="button" onClick={() => show(k)} className="flex min-h-14 w-full items-center justify-between font-semibold">{l}<Icon name="chev" /></button></li>)}
      </ul>
      <button type="button" onClick={() => show("inc")} className="mt-3 min-h-[54px] w-full rounded-full text-[17px] font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">See all details</button>
      <Sheet open={!!open} onClose={() => setOpen(null)} title={t.name}>
        <div className="grid gap-6">{DET.map(([k, l]) => <section key={k} id={"dx-" + k} className="scroll-mt-4"><h3 className="mb-2 text-lg font-semibold">{l}</h3>{body[k]}</section>)}</div>
      </Sheet>
      <TalkSheet open={talk} onClose={() => setTalk(false)} />
    </section>
  );
}
