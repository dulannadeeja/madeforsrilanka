"use client";
import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import type { Thing } from "@/lib/data/things";
import { FEELS, MAX_FEELS, noClimb, type Answers, type Feel, type Who } from "@/lib/planner";
import { pickThings } from "@/lib/thing-picks";
import { useKotiya } from "@/lib/useKotiya";
import { useMonths } from "@/i18n/months";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ThingRow } from "./ThingCard";

const noop = () => () => {}, thisMonth = () => new Date().getMonth();
const WHO: Who[] = ["couple", "honeymoon", "family", "friends", "slow", "solo"];
type Choice = { feel: Feel[]; mon?: number; who?: Who };
const Chip = ({ on, off, onClick, children }: { on: boolean; off?: boolean; onClick: () => void; children: React.ReactNode }) =>
  <button type="button" aria-pressed={on} disabled={off} onClick={onClick} className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 font-medium ${on ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"} ${off ? "opacity-40" : ""}`}>{on && <Icon name="tick" size={16} />}{children}</button>;

/**
 * Kotiya's 5 picks (Dulan, 2026-12-05): from what the visitor told Kotiya (feeling, month, group), kept only in this browser.
 * Above the cards a bar shows what they are based on, as chips; it opens one sheet with the 3 questions (like Vrbo,
 * Tripadvisor, Amazon). "Clear" forgets it all. Nothing leaves the browser.
 */
export function KotiyaPicks({ things }: { things: Thing[] }) {
  const t = useTranslations("Things.browser"), tp = useTranslations("Plan"), M = useMonths();
  const { answers: a, save } = useKotiya();
  const now = useSyncExternalStore(noop, thisMonth, () => null); // the visitor's month, known only in the browser
  const cur: Choice = { feel: a.feel ?? [], mon: typeof a.mon === "number" ? a.mon : undefined, who: a.who };
  const [draft, setDraft] = useState<Choice | null>(null), open = draft !== null;
  const saved = !!(cur.feel.length || cur.mon != null || cur.who);
  const picks = pickThings({ feel: cur.feel, who: cur.who, mon: cur.mon ?? now ?? undefined, noClimb: noClimb(a) }, things) as Thing[];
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
