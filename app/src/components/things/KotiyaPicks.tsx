"use client";
import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import type { Thing } from "@/lib/data/things";
import { FEELS, MAX_FEELS, people, type Answers, type Feel, type Who } from "@/lib/planner";
import { pickRanked, type RankThing } from "@/lib/kotiya/serve/thing-rank";
import { ADULT_AGE } from "@/lib/kotiya/serve/from-planner";
import { useKotiya } from "@/lib/useKotiya";
import { useMonths } from "@/i18n/months";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ThingRow } from "./ThingCard";

const noop = () => () => {}, thisMonth = () => new Date().getMonth();
const WHO: Who[] = ["couple", "honeymoon", "family", "friends", "slow", "solo"];
type Choice = { feel: Feel[]; mon?: number; who?: Who };
/** How many picks show. */
const PICKS = 5;
/**
 * The youngest guest decides (Kotiya 2.0's age rule): each child's age from the planner when saved, else a child of 8
 * (sample age, as on home; builder 2026-12-30, to confirm). No group: adults only.
 */
const agesOf = (a: Answers): number[] => {
  if (a.who === "solo") return [ADULT_AGE];
  if (a.who !== "family") return [ADULT_AGE, ADULT_AGE];
  const kids = people(a)[1];
  return [ADULT_AGE, ...(a.kage?.length && a.kage.length === kids ? a.kage : [8])];
};
/** The planner's walking ticks as Kotiya 2.0's needs (as fromPlanner). */
const needsOf = (a: Answers): string[] => [...((a.pace ?? []).includes("noclimb") ? ["noclimb"] : []), ...((a.pace ?? []).includes("easy") || a.mob === 1 ? ["easy"] : [])];
const Chip = ({ on, off, onClick, children }: { on: boolean; off?: boolean; onClick: () => void; children: React.ReactNode }) =>
  <button type="button" aria-pressed={on} disabled={off} onClick={onClick} className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 font-medium ${on ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"} ${off ? "opacity-40" : ""}`}>{on && <Icon name="tick" size={16} />}{children}</button>;

/**
 * Kotiya's 5 picks (Dulan, 2026-12-05; Kotiya 2.0's rule since switchover S7, 2026-12-30): from what the visitor told
 * Kotiya (feeling, month, group), kept only in this browser; the page sends small copies of the things (rankThings).
 * Above the cards a bar shows what they are based on, as chips; it opens one sheet with the 3 questions (like Vrbo,
 * Tripadvisor, Amazon). "Clear" forgets it all. Nothing leaves the browser.
 */
export function KotiyaPicks({ things, rank }: { things: Thing[]; rank: RankThing[] }) {
  const t = useTranslations("Things.browser"), tp = useTranslations("Plan"), M = useMonths();
  const { answers: a, save } = useKotiya();
  const now = useSyncExternalStore(noop, thisMonth, () => null); // the visitor's month, known only in the browser
  const cur: Choice = { feel: a.feel ?? [], mon: typeof a.mon === "number" ? a.mon : undefined, who: a.who };
  const [draft, setDraft] = useState<Choice | null>(null), open = draft !== null;
  const saved = !!(cur.feel.length || cur.mon != null || cur.who);
  // Kotiya 2.0's rule (switchover S7, Dulan 2026-12-30): main things for the interests, open in the month, fine for the group
  // and the walking, most popular first; the most popular other things fill the row to 5.
  const byId = new Map(things.map((x) => [x.id, x]));
  const picks = pickRanked(rank, { tiles: cur.feel, ages: agesOf({ ...a, who: cur.who }), month: cur.mon ?? now ?? null, needs: needsOf(a) }, PICKS, true)
    .map((id) => byId.get(id)).filter((x): x is Thing => !!x);
  const d = draft ?? cur, upd = (p: Partial<Choice>) => setDraft({ ...d, ...p });
  const toggleFeel = (f: Feel) => upd({ feel: d.feel.includes(f) ? d.feel.filter((x) => x !== f) : [...d.feel, f] });
  const apply = () => { const n: Answers = { ...a, feel: d.feel.length ? d.feel : undefined, mon: d.mon, who: d.who }; save(n); setDraft(null); };
  const clear = () => save({ ...a, feel: undefined, mon: undefined, who: undefined });
  const chips = [...cur.feel.map((f) => tp(`feel.${f}.name`)), ...(cur.mon != null ? [M.long(cur.mon)] : []), ...(cur.who ? [tp(`who.${cur.who}`)] : [])];
  const bar = (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => setDraft(cur)} aria-haspopup="dialog" className="flex min-h-[44px] max-w-full flex-wrap items-center gap-1.5 rounded-full bg-tint py-1.5 pl-4 pr-2 text-left">
        <span className="text-mute">{saved ? t("forYou") : now != null ? t("forMonth", { month: M.long(now) }) : t("tellKotiya")}</span>
        {chips.map((c) => <span key={c} className="rounded-full bg-card px-2.5 py-0.5 text-[15px] font-medium">{c}</span>)}
        <span className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-[15px] font-medium text-white">{saved ? t("change") : t("choose")}</span>
      </button>
      {saved && <button type="button" onClick={clear} className="tap min-h-[44px] px-1 font-medium underline underline-offset-4">{t("clear")}</button>}
    </div>
  );
  return (
    <>
      <ThingRow key={picks.map((x) => x.id).join()} /* new picks start at the first card */ title={<><span className="grid size-[30px] place-items-center rounded-full bg-lime sm:size-10"><Image src="/img/kotiya-head.svg" alt="" width={32} height={32} className="size-6 sm:size-8" /></span>{t("picks")}</>} list={picks} pick eager={2} bar={bar} />
      <Sheet open={open} onClose={() => setDraft(null)} title={t("sheetTitle")}>
        <div className="grid gap-5">
          <fieldset><legend className="font-semibold">{t("qLike")} <span className="font-normal text-mute">{t("upTo2")}</span></legend>
            <div className="mt-2 flex flex-wrap gap-2">{FEELS.map(([f]) => <Chip key={f} on={d.feel.includes(f)} off={!d.feel.includes(f) && d.feel.length >= MAX_FEELS} onClick={() => toggleFeel(f)}>{tp(`feel.${f}.name`)}</Chip>)}</div></fieldset>
          <fieldset><legend className="font-semibold">{t("qWhen")}</legend>
            <div className="mt-2 flex flex-wrap gap-2">{Array.from({ length: 12 }, (_, m) => <Chip key={m} on={d.mon === m} onClick={() => upd({ mon: d.mon === m ? undefined : m })}>{M.short(m)}</Chip>)}</div></fieldset>
          <fieldset><legend className="font-semibold">{t("qWho")}</legend>
            <div className="mt-2 flex flex-wrap gap-2">{WHO.map((w) => <Chip key={w} on={d.who === w} onClick={() => upd({ who: d.who === w ? undefined : w })}>{tp(`who.${w}`)}</Chip>)}</div></fieldset>
          <p className="text-small text-mute">{t("keptHere")}</p>
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={() => setDraft({ feel: [] })} className="tap min-h-[44px] font-medium underline underline-offset-4">{t("clearAll")}</button>
            <Button onClick={apply}>{t("showPicks")}</Button>
          </div>
        </div>
      </Sheet>
    </>
  );
}
