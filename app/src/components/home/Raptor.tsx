"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";

const CH: [string, number][] = [["The coast road", 0], ["Elephants on the road", 4], ["Inside your 4×4", 19.5], ["Back roads in convoy", 27.6], ["Arugam Bay", 47.4]];
const MODES = {
  adv: ["Adventure", [["Off the tar road", "Tracks a normal car or coach can't take."], ["Waterfalls and wild corners", "The places at the end of the mud."], ["Your driver-guide at the wheel", "Local roads, driven by someone who knows them."]]],
  com: ["Comfort", [["A private 4×4, just for you", "No shared seats, no strangers."], ["Sit high, see more", "Big windows over tea hills and paddy fields."], ["Long days made easy", "Room for your bags, stops whenever you like."]]],
} as const;
type Way = { kind: string; title: string; meta: string; price: React.ReactNode; cta: string; href: string };

/** "Some roads need a 4×4." (mockup #raptor): the film with chapters, Adventure / Comfort, and the two ways to book. */
export function Raptor({ ways }: { ways: Way[] }) {
  const v = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(0), [playing, setPlaying] = useState(false), [mode, setMode] = useState<"adv" | "com">("adv");
  const play = () => { const e = v.current; if (!e) return; if (e.paused) { if (!e.getAttribute("src")) e.src = "/vid/raptor.mp4"; e.play().catch(() => {}); } else e.pause(); };
  const seek = (t: number) => { const e = v.current; if (!e) return; if (!e.getAttribute("src")) e.src = "/vid/raptor.mp4"; const go = () => { e.currentTime = t; e.play().catch(() => {}); }; if (e.readyState > 0) go(); else e.addEventListener("loadedmetadata", go, { once: true }); };
  const onTime = () => { const t = v.current?.currentTime ?? 0; let i = 0; CH.forEach(([, s], j) => { if (t >= s) i = j; }); setNow(i); };
  const list = (k: "adv" | "com") => (
    <ul className="grid">{MODES[k][1].map(([b, s]) => (
      <li key={b} className="grid border-b border-[rgba(245,245,235,.12)] py-2 min-[900px]:gap-0.5 min-[900px]:border-0 min-[900px]:py-2.5"><b className="text-[15.5px] font-medium tracking-[-0.01em] sm:text-[16.5px]">{b}</b><span className="text-[14px] text-[#A9A99C] sm:text-[14.5px]">{s}</span></li>))}</ul>);
  return (
    <section id="raptor" className="relative isolate mt-8 overflow-hidden bg-[#0F0F0B] py-11 text-[#F5F5EB] sm:mt-[110px] sm:pb-24 sm:pt-[104px]">
      <div aria-hidden className="absolute inset-x-[-10%] top-[-10%] -z-10 h-[70%] bg-[url(/vid/raptor-poster.jpg)] bg-cover bg-center opacity-[.28] blur-[70px] saturate-[1.2]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,15,11,.2),#0F0F0B_62%)]" />
      <div className="mx-auto grid max-w-[1280px] grid-cols-[minmax(0,1fr)] px-4 [grid-template-areas:'head'_'film'_'duo'_'ways'_'note'] min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,440px)] min-[900px]:gap-x-[72px] min-[900px]:[grid-template-areas:'head_film'_'ch_film'_'duo_film'_'ways_ways'_'note_note']">
        <div className="[grid-area:head]">
          <h2 className="max-w-[11ch] text-balance text-[34px] font-medium leading-[.98] tracking-[-0.035em] sm:text-[clamp(40px,5vw,72px)]">Some roads need a 4×4.</h2>
          <p className="mt-2.5 max-w-[44ch] text-[15px] leading-normal text-[#C9C9BC] sm:mt-5 sm:text-[17.5px] sm:leading-[1.55]">A private 4×4 for your group, with your driver-guide at the wheel. Off the tar road by day, then back to your hotel in comfort.</p>
        </div>
        <div className="relative mt-[18px] aspect-square overflow-hidden rounded-[22px] bg-[#26261F] shadow-[0_40px_90px_-30px_rgba(0,0,0,.8),0_0_0_1px_rgba(245,245,235,.08)] [grid-area:film] sm:max-[899px]:max-w-[460px] sm:mt-6 sm:aspect-[4/5] min-[900px]:mt-0 min-[900px]:aspect-[9/16] min-[900px]:rounded-[30px]">
          <video ref={v} muted loop playsInline preload="none" poster="/vid/raptor-poster.jpg" onTimeUpdate={onTime} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} className="absolute inset-0 size-full object-cover" aria-label="Our 4×4s on the road to Arugam Bay: wild elephants, back roads, the beach" />
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-b from-transparent to-[rgba(10,10,8,.75)]" />
          <span className="absolute left-3.5 top-[26px] z-[2] rounded-full bg-ink/60 px-2.5 py-1 text-[14px]">Sample video</span>
          <button type="button" onClick={play} aria-label={playing ? "Pause video" : "Play video"} className="absolute right-3 top-6 z-[2] grid size-11 place-items-center rounded-full bg-[rgba(20,20,15,.55)] backdrop-blur-md">
            {playing ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg> : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>}
          </button>
          <p aria-hidden className="absolute bottom-3 left-3.5 right-[18px] z-[2] text-[17px] font-medium tracking-[-0.01em] sm:bottom-4 sm:left-[18px] sm:text-[19px] min-[900px]:hidden">{CH[now][0]}</p>
        </div>
        <ol aria-label="In this film" className="mt-10 hidden [grid-area:ch] min-[900px]:grid">
          {CH.map(([t, s], i) => <li key={t}><button type="button" aria-current={i === now} onClick={() => seek(s)} className={`block min-h-[44px] w-full py-[3px] text-left text-[clamp(24px,2.4vw,34px)] font-medium leading-[1.18] tracking-[-0.025em] transition-colors hover:text-[#C9C9BC] ${i === now ? "text-[#F5F5EB]" : "text-[#8F8F84]"}`}>{t}</button></li>)}
        </ol>
        <div className="mt-4 [grid-area:duo] sm:mt-[26px] min-[900px]:mt-11 min-[900px]:grid min-[900px]:grid-cols-2 min-[900px]:gap-x-8 min-[900px]:border-t min-[900px]:border-[rgba(245,245,235,.14)] min-[900px]:pt-6">
          <div role="tablist" aria-label="4×4 days" className="inline-grid grid-cols-2 rounded-full bg-[rgba(245,245,235,.08)] p-1 min-[900px]:hidden">
            {(["adv", "com"] as const).map((k) => <button key={k} role="tab" type="button" aria-selected={mode === k} onClick={() => setMode(k)} className={`min-h-[44px] rounded-full px-[18px] text-[14.5px] font-medium sm:min-h-[44px] sm:px-[22px] sm:text-[15px] ${mode === k ? "bg-lime text-ink" : "text-[#C9C9BC]"}`}>{MODES[k][0]}</button>)}
          </div>
          {(["adv", "com"] as const).map((k) => (
            <div key={k} className={`mt-0.5 min-[900px]:mt-0 min-[900px]:block ${mode === k ? "" : "hidden"}`}>
              <h3 className="hidden text-[14px] font-medium tracking-[.02em] text-lime min-[900px]:block">{MODES[k][0]}</h3>
              <div className="min-[900px]:mt-2">{list(k)}</div>
            </div>))}
        </div>
        <div className="mt-7 grid gap-2.5 [grid-area:ways] min-[900px]:mt-16 min-[900px]:grid-cols-2 min-[900px]:gap-3.5">
          {ways.map((w) => (
            <Link key={w.title} href={w.href} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-2.5 gap-y-0.5 rounded-[18px] border border-[rgba(245,245,235,.1)] bg-[rgba(245,245,235,.055)] px-4 pb-3 pt-3.5 transition-colors [grid-template-areas:'b_b'_'m_m'_'p_i'] hover:border-[rgba(245,245,235,.2)] hover:bg-[rgba(245,245,235,.09)] sm:gap-x-3.5 sm:gap-y-1 sm:rounded-[24px] sm:px-6 sm:pb-[22px] sm:pt-6 sm:[grid-template-areas:'k_k'_'b_b'_'m_m'_'p_i']">
              <span className="hidden text-[14px] text-[#A9A99C] [grid-area:k] sm:block">{w.kind}</span>
              <b className="text-[16.5px] font-medium tracking-[-0.015em] [grid-area:b] sm:text-[21px]">{w.title}</b>
              <span className="text-[14px] text-[#C9C9BC] [grid-area:m] sm:text-[14.5px]">{w.meta}</span>
              <span className="mt-2 text-[21px] font-medium tracking-[-0.03em] tabular-nums [grid-area:p] sm:mt-[18px] sm:text-[30px]">{w.price}</span>
              <i className="inline-flex min-h-10 items-center gap-1 whitespace-nowrap rounded-full bg-lime px-3.5 text-[14px] font-medium not-italic text-ink [grid-area:i] sm:min-h-[44px] sm:px-[18px] sm:text-[15px]">{w.cta}<Icon name="chev" size={15} /></i>
            </Link>))}
        </div>
        <p className="mt-2.5 text-[14px] text-[#8F8F84] [grid-area:note] sm:mt-3.5">4×4s are limited, so we confirm yours when you book.</p>
      </div>
    </section>
  );
}
