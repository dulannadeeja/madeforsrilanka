"use client";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import type { Car, Guide } from "@/lib/data/fleet";
import { Icon } from "@/components/ui/Icon";

/** The driver-guide a guest asks for, kept in this browser until booking (we confirm within 24 hours). */
export const GUIDE_WISH_KEY = "mfsl-guide-wish";
const subs = new Set<() => void>();
const readWish = () => { try { return localStorage.getItem(GUIDE_WISH_KEY) ?? ""; } catch { return ""; } };
function useWish() {
  const wish = useSyncExternalStore((l) => { subs.add(l); return () => subs.delete(l); }, readWish, () => "");
  const set = (v: string) => { try { if (v) localStorage.setItem(GUIDE_WISH_KEY, v); else localStorage.removeItem(GUIDE_WISH_KEY); } catch { /* private mode */ } subs.forEach((l) => l()); };
  return [wish, set] as const;
}
/** "Sample name A" (the sample guides) → the short name on the button. */
const SAMPLE = "Sample name "; // i18n-ignore: matches the sample data, not page text

export function GuideCard({ g, small }: { g: Guide; small?: boolean }) {
  const [wish, setWish] = useWish(), on = wish === g.name, t = useTranslations("Crew.card");
  const short = g.name.startsWith(SAMPLE) ? t("guideN", { x: g.name.slice(SAMPLE.length) }) : g.name;
  return (
    <article className={`overflow-hidden rounded-[24px] bg-card ${small ? "max-[640px]:grid max-[640px]:grid-cols-[84px_minmax(0,1fr)] max-[640px]:items-center max-[640px]:rounded-[20px] max-[640px]:shadow-[inset_0_0_0_1px_var(--color-line)]" : ""}`}>
      <div className={`grid aspect-[5/2] place-items-center bg-tint text-center text-mute sm:aspect-[4/3] ${small ? "max-[640px]:aspect-square max-[640px]:h-[84px] max-[640px]:text-[14px]" : ""}`}>{t("realPhoto")}</div>
      <div className={`grid gap-1 p-4 ${small ? "max-[640px]:gap-0.5 max-[640px]:px-3 max-[640px]:py-2" : ""}`}>
        <b className="text-[18px] font-semibold">{g.name}</b><span>{g.languages}</span>
        <small className="text-small text-mute">{t("years", { n: g.years ?? "", home: g.home ?? "" })}</small>
        {!small && <>
          {g.line && <p className="mt-1">{g.line}</p>}
          <p className="flex items-center gap-1.5 text-small"><Icon name="tick" size={16} />{t("checked")}</p>
          <button type="button" aria-pressed={on} onClick={() => setWish(on ? "" : g.name)}
            className={`mt-2 min-h-[46px] rounded-full px-5 font-medium ${on ? "bg-ink text-white" : "shadow-[inset_0_0_0_1.5px_var(--color-ink)]"}`}>{on ? t("asked", { name: short }) : t("ask", { name: short })}</button>
        </>}
      </div>
    </article>
  );
}

export function CarCard({ c, small }: { c: Car; small?: boolean }) {
  const t = useTranslations("Crew.card");
  return (
    <article className="overflow-hidden rounded-[24px] bg-card">
      <div className="relative aspect-[16/10] bg-tint">{c.image && <Image src={`/img/${c.image}.jpg`} alt="" fill sizes="(min-width: 768px) 25vw, 90vw" className="object-cover" />}
        <span className="absolute bottom-2 left-2 rounded-full bg-ink/65 px-2.5 py-0.5 text-small text-white">{t("samplePhoto")}</span></div>
      <div className="grid gap-1 p-4">
        <b className="text-[18px] font-semibold">{c.name}</b><span>{t("seats", { seats: c.seats, bags: c.bigBags })}</span>
        {!small && <ul className="mt-1 grid list-disc gap-0.5 pl-5"><li>{t("ac")}</li><li>{t("seatsFree")}</li><li>{c.onRequest ? t("onRequest") : t("confirm")}</li></ul>}
      </div>
    </article>
  );
}
