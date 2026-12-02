"use client";
import Image from "next/image";
import { useSyncExternalStore } from "react";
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
const short = (name: string) => name.replace("Sample name ", "guide ");

export function GuideCard({ g, small }: { g: Guide; small?: boolean }) {
  const [wish, setWish] = useWish(), on = wish === g.name;
  return (
    <article className={`overflow-hidden rounded-[24px] bg-card ${small ? "max-[640px]:grid max-[640px]:grid-cols-[84px_minmax(0,1fr)] max-[640px]:items-center max-[640px]:rounded-[20px] max-[640px]:shadow-[inset_0_0_0_1px_var(--color-line)]" : ""}`}>
      <div className={`grid aspect-[5/2] place-items-center bg-tint text-center text-mute sm:aspect-[4/3] ${small ? "max-[640px]:aspect-square max-[640px]:h-[84px] max-[640px]:text-[14px]" : ""}`}>Real photo here</div>
      <div className={`grid gap-1 p-4 ${small ? "max-[640px]:gap-0.5 max-[640px]:px-3 max-[640px]:py-2" : ""}`}>
        <b className="text-[18px] font-semibold">{g.name}</b><span>{g.languages}</span>
        <small className="text-small text-mute">{g.years} years with guests · from {g.home} · sample</small>
        {!small && <>
          {g.line && <p className="mt-1">{g.line}</p>}
          <p className="flex items-center gap-1.5 text-small"><Icon name="tick" size={16} />Checked in person by our crew</p>
          <button type="button" aria-pressed={on} onClick={() => setWish(on ? "" : g.name)}
            className={`mt-2 min-h-[46px] rounded-full px-5 font-medium ${on ? "bg-ink text-white" : "shadow-[inset_0_0_0_1.5px_var(--color-ink)]"}`}>{on ? `✓ You asked for ${short(g.name)}` : `Ask for ${short(g.name)}`}</button>
        </>}
      </div>
    </article>
  );
}

export function CarCard({ c, small }: { c: Car; small?: boolean }) {
  return (
    <article className="overflow-hidden rounded-[24px] bg-card">
      <div className="relative aspect-[16/10] bg-tint">{c.image && <Image src={`/img/${c.image}.jpg`} alt="" fill sizes="(min-width: 768px) 25vw, 90vw" className="object-cover" />}
        <span className="absolute bottom-2 left-2 rounded-full bg-ink/65 px-2.5 py-0.5 text-small text-white">Sample photo</span></div>
      <div className="grid gap-1 p-4">
        <b className="text-[18px] font-semibold">{c.name}</b><span>Up to {c.seats} guests · {c.bigBags} big bags</span>
        {!small && <ul className="mt-1 grid list-disc gap-0.5 pl-5"><li>Air conditioning</li><li>Child seats free for ages 7 and under</li><li>{c.onRequest ? "On request, for rough roads" : "Age and model: owner to confirm"}</li></ul>}
      </div>
    </article>
  );
}
