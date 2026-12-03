"use client";
import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "./Icon";

/**
 * A sheet over the page: slides up from the bottom on phones, centred on computers.
 * Escape, the ✕ or a tap on the dimmed page closes it. Focus moves in, and goes back where it came from on close.
 */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const t = useTranslations("UI"), ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close.current(); };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = prev; back?.focus(); };
  }, [open]); // runs only when the sheet opens or closes, so taps inside it keep their focus
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid items-end justify-items-center md:items-center">
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}
        className="relative max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-t-[28px] bg-card px-5 pb-8 pt-4 outline-none md:rounded-[28px]">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-sand md:hidden" aria-hidden />
        <div className="mb-3 flex items-start justify-between gap-4">
          <h2 className="text-2xl font-medium tracking-tight">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t("close")} className="grid size-11 shrink-0 place-items-center rounded-full bg-tint"><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
