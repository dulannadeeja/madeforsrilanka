"use client";
import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { get } from "@/lib/pricing";
import { tripFacts } from "@/lib/trips/days";
import { Sheet } from "@/components/ui/Sheet";
import { Icon } from "@/components/ui/Icon";
import { TalkSheet } from "@/components/site/TalkToUs";
import { useTrip } from "./context";
import { FitBox, GuideBox, Included } from "./TripInfo";

const DET = ["inc", "exp", "pick", "acc", "lang", "canc", "help"] as const;
const UL = ({ items }: { items: React.ReactNode[] }) => <ul className="grid list-disc gap-1 pl-5">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;

/** Phones only (tripadvisor-plan.md §2): a tap-to-open list of the trip details; computers show the sections open. */
export function PhoneDetails() {
  const { t, rows } = useTrip(), tr = useTranslations("Trip"), td = useTranslations("Trip.Details");
  const [open, setOpen] = useState<string | null>(null), [talk, setTalk] = useState(false);
  const dep = get(t.settings, "booking.deposit_percent");
  const body: Record<string, React.ReactNode> = {
    inc: <Included />, exp: <div className="grid gap-3"><FitBox /><GuideBox /></div>,
    pick: <UL items={[td("p1"), td("p2"), td("p3"), td("p4"), td("p5")]} />,
    acc: <UL items={[td("a1"), td("a2", { n: tripFacts(rows, t.legs, t.coords).hard }), td("a3"), td("a4")]} />,
    lang: <UL items={[td("l1"), td("l2")]} />,
    canc: <UL items={[td("c1", { n: dep }), td("c2"), td("c3"), td("c4"), td("c5"), td("c6"), td("c7")]} />,
    help: <UL items={[td("h1"), <button key="w" type="button" onClick={() => setTalk(true)} className="inline-flex min-h-[44px] items-center underline">{td("h2")}</button>, <Link key="s" href="/safety" className="inline-flex min-h-[44px] items-center underline">{tr("safety")}</Link>]} />,
  };
  const show = (k: string) => { setOpen(k); setTimeout(() => document.getElementById("dx-" + k)?.scrollIntoView({ block: "start" }), 50); };
  return (
    <section id="tdet" className="scroll-mt-40 sm:hidden">
      <h2 className="text-[24px] font-medium tracking-tight">{td("title")}</h2>
      <ul className="mt-2 border-t border-line">
        {DET.map((k) => <li key={k} className="border-b border-line"><button type="button" onClick={() => show(k)} className="flex min-h-[52px] w-full items-center justify-between text-[15px] font-semibold">{td(`det.${k}`)}<Icon name="chev" /></button></li>)}
      </ul>
      <button type="button" onClick={() => show("inc")} className="mt-3 min-h-[46px] w-full rounded-full text-[16px] font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">{td("seeAll")}</button>
      <Sheet open={!!open} onClose={() => setOpen(null)} title={t.name}>
        <div className="grid gap-6">{DET.map((k) => <section key={k} id={"dx-" + k} className="scroll-mt-4"><h3 className="mb-2 text-lg font-semibold">{td(`det.${k}`)}</h3>{body[k]}</section>)}</div>
      </Sheet>
      <TalkSheet open={talk} onClose={() => setTalk(false)} />
    </section>
  );
}
