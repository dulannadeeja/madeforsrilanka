"use client";
import { useTranslations } from "next-intl";
import { Icon } from "./Icon";

/** − value + with 44 px round buttons. */
/** `unit` is the singular word for the button labels ("One adult fewer"). */
export function Stepper({ label, unit, value, min = 0, max = 99, onChange, hint }: { label: string; unit?: string; value: number; min?: number; max?: number; onChange: (v: number) => void; hint?: string }) {
  const t = useTranslations("UI"), u = unit ?? label.toLowerCase();
  const btn = "grid size-11 place-items-center rounded-full shadow-[inset_0_0_0_1px_var(--color-sand)] disabled:opacity-40";
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-base">{label}{hint && <small className="ml-1 text-small text-mute">{hint}</small>}</span>
      <div className="flex items-center gap-4">
        <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={t("fewer", { unit: u })}><Icon name="minus" /></button>
        <output className="min-w-6 text-center text-2xl tabular-nums" aria-live="polite">{value}</output>
        <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={t("more", { unit: u })}><Icon name="plus" /></button>
      </div>
    </div>
  );
}
