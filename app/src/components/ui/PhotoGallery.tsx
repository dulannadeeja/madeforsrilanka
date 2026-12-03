"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "./Icon";

/** Swipeable photos with a "1/5" counter and a full-screen viewer (arrows, swipe, Escape). Photos are labelled samples until real ones arrive. */
export function PhotoGallery({ photos, label, wide = false }: { photos: { src: string; alt?: string }[]; label?: string; /** place pages: full-width photos, two side by side on computers (mockup .pgal) */ wide?: boolean }) {
  const t = useTranslations("UI"), lab = label ?? t("samplePhotos"), grid5 = !wide && photos.length >= 5;
  const [i, setI] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + photos.length) % photos.length)), [photos.length]);
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open, step]);
  return (
    <div className="relative">
      {/* Phones: swipe, with the next photo peeking. Computers: one big photo and four small ones (mockup), when there are 5+. */}
      <div className={`flex snap-x snap-mandatory gap-1.5 overflow-x-auto rounded-[20px] [scrollbar-width:none] ${grid5 ? "md:grid md:h-[340px] md:grid-cols-4 md:grid-rows-2 md:overflow-hidden" : ""}`}
        onScroll={(e) => { const el = e.currentTarget; setI(Math.min(photos.length - 1, Math.round(el.scrollLeft / (el.firstElementChild as HTMLElement).offsetWidth))); }}>
        {photos.map((p, n) => (
          <button key={p.src + n} type="button" onClick={() => setOpen(n)} aria-label={t("seePhoto", { n: n + 1, total: photos.length })}
            className={`relative shrink-0 snap-start cursor-zoom-in sm:h-[300px] sm:w-full md:h-[340px] md:w-[calc(50%-3px)] ${wide ? "h-[300px] w-full" : "h-[200px] w-[86%]"} ${grid5 ? `md:h-auto md:w-auto ${n === 0 ? "md:col-span-2 md:row-span-2" : n > 4 ? "md:hidden" : ""}` : ""}`}>
            <Image src={p.src} alt={p.alt ?? ""} fill sizes="(min-width: 768px) 50vw, 100vw" className="rounded-[20px] object-cover" priority={n === 0} />
          </button>
        ))}
      </div>
      <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full bg-ink/70 px-2.5 py-0.5 text-small font-semibold text-white tabular-nums">{i + 1}/{photos.length}</span>
      <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full bg-ink/60 px-2.5 py-0.5 text-small text-white">{lab}</span>
      {open !== null && (
        <div role="dialog" aria-modal="true" aria-label={t("photos")} className="fixed inset-0 z-[60] grid place-items-center bg-[rgba(10,10,8,.94)]"
          onTouchStart={(e) => ((e.currentTarget as HTMLElement).dataset.x = String(e.touches[0].clientX))}
          onTouchEnd={(e) => { const x0 = Number((e.currentTarget as HTMLElement).dataset.x); const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); }}>
          <div className="relative h-[84vh] w-screen"><Image src={photos[open].src} alt={photos[open].alt ?? ""} fill sizes="100vw" className="object-contain" /></div>
          <button type="button" autoFocus onClick={() => setOpen(null)} aria-label={t("close")} className="absolute right-3.5 top-3.5 grid size-12 place-items-center rounded-full bg-white/15 text-white"><Icon name="close" size={22} /></button>
          {photos.length > 1 && <>
            <button type="button" onClick={() => step(-1)} aria-label={t("prevPhoto")} className="absolute left-2.5 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white"><Icon name="back" size={22} /></button>
            <button type="button" onClick={() => step(1)} aria-label={t("nextPhoto")} className="absolute right-2.5 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white"><Icon name="chev" size={22} /></button>
          </>}
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white tabular-nums">{open + 1}/{photos.length} · {lab}</span>
        </div>
      )}
    </div>
  );
}
