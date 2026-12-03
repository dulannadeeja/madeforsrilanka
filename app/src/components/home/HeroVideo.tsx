"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/ui/Icon";

/** Hero film (sample; video rights still to confirm). Stays a still photo on Save-Data, slow networks or reduced motion. */
export function HeroVideo() {
  const t = useTranslations("HeroVideo"), v = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (c?.saveData || /2g/.test(c?.effectiveType ?? "") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.src = matchMedia("(max-width: 640px)").matches ? "/vid/hero-m.mp4" : "/vid/hero-d.mp4";
    el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, []);
  const toggle = () => { const el = v.current; if (!el) return; if (el.paused) { if (!el.src) el.src = "/vid/hero-d.mp4"; el.play(); setPlaying(true); } else { el.pause(); setPlaying(false); } };
  return (
    <div className="relative mt-10 overflow-hidden rounded-[28px]">
      <video ref={v} muted loop playsInline preload="none" poster="/vid/hero-poster.jpg" className="aspect-[4/5] w-full object-cover sm:aspect-[16/9]"
        aria-label={t("film")} />
      <button type="button" onClick={toggle} aria-label={playing ? t("pause") : t("play")} className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-white/85">
        {playing ? <span className="flex gap-1"><i className="block h-4 w-1.5 rounded bg-ink" /><i className="block h-4 w-1.5 rounded bg-ink" /></span> : <Icon name="chev" size={22} />}
      </button>
      <span className="absolute bottom-3 left-3 rounded-full bg-ink/60 px-2.5 py-0.5 text-small text-white">{t("sample")}</span>
    </div>
  );
}
