"use client";
import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import type { Thing } from "@/lib/data/things";
import { FEELS, type Feel, type Who } from "@/lib/planner";
import { pickThings } from "@/lib/thing-picks";
import { useKotiya } from "@/lib/useKotiya";
import { useMonths } from "@/i18n/months";
import { ThingRow } from "./ThingCard";

const noop = () => () => {}, thisMonth = () => new Date().getMonth();
const WHO: Who[] = ["couple", "family", "friends", "slow", "solo"];
const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) =>
  <button type="button" aria-pressed={on} onClick={onClick} className={`min-h-[44px] rounded-full px-4 font-medium ${on ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>{children}</button>;

/**
 * Kotiya's 5 picks (Dulan, 2026-12-05): from what the visitor told Kotiya (feeling, month, group), kept in this browser.
 * The line above always says what they are based on; "Change" edits it here, "Forget" clears it. Nothing leaves the browser.
 */
export function KotiyaPicks({ things }: { things: Thing[] }) {
  const t = useTranslations("Things.browser"), tp = useTranslations("Plan"), M = useMonths();
  const { answers: a, save } = useKotiya();
  const [open, setOpen] = useState(false);
  const now = useSyncExternalStore(noop, thisMonth, () => null); // the visitor's month, known only in the browser
  const mon = typeof a.mon === "number" ? a.mon : now ?? undefined, feel = a.feel ?? [], saved = !!(feel.length || a.who || typeof a.mon === "number");
  const picks = pickThings({ feel, who: a.who, mon }, things) as Thing[];
  const parts = [...feel.map((f) => tp(`feel.${f}.name`)), ...(mon != null ? [M.long(mon)] : []), ...(a.who ? [tp(`who.${a.who}`)] : [])];
  const set = (p: Partial<typeof a>) => save({ ...a, ...p });
  const toggleFeel = (f: Feel) => set({ feel: feel.includes(f) ? feel.filter((x) => x !== f) : [...feel, f].slice(-2) });
  return (
    <div>
      <ThingRow title={<><span className="grid size-[30px] place-items-center rounded-full bg-lime sm:size-10"><Image src="/img/kotiya-head.svg" alt="" width={32} height={32} className="size-6 sm:size-8" /></span>{t("picks")}</>} list={picks} pick eager={2} />
      <p className="-mt-2 mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-mute">
        <span>{saved ? t("pickedFor", { what: parts.join(" · ") }) : mon != null ? t("pickedMonth", { month: M.long(mon) }) : t("pickedAll")}</span>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="tap min-h-[44px] font-medium text-ink underline">{t("change")}</button>
        {saved && <button type="button" onClick={() => { save({}); setOpen(false); }} className="tap min-h-[44px] font-medium text-ink underline">{t("forget")}</button>}
      </p>
      {open && <div className="mb-6 grid gap-3 rounded-[20px] bg-tint p-4">
        <p className="text-small text-mute">{t("keptHere")}</p>
        <div className="flex flex-wrap gap-2">{FEELS.map(([f]) => <Chip key={f} on={feel.includes(f)} onClick={() => toggleFeel(f)}>{tp(`feel.${f}.name`)}</Chip>)}</div>
        <div className="flex flex-wrap gap-2">{Array.from({ length: 12 }, (_, m) => <Chip key={m} on={a.mon === m} onClick={() => set({ mon: a.mon === m ? undefined : m })}>{M.short(m)}</Chip>)}</div>
        <div className="flex flex-wrap gap-2">{WHO.map((w) => <Chip key={w} on={a.who === w} onClick={() => set({ who: a.who === w ? undefined : w })}>{tp(`who.${w}`)}</Chip>)}</div>
      </div>}
    </div>
  );
}
