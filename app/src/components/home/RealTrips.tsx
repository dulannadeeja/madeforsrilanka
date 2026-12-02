"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Icon } from "@/components/ui/Icon";

/** Placeholder posts (mockup RT) until guests share theirs, with permission: image, filter, who, from, when, caption, seen on, link. */
const RT: [string, string, string, string, string, string, string, string][] = [
  ["vid:raptor", "Adventure", "Our crew", "Elpitiya", "Day trip · 4×4", "The last muddy kilometre to the falls", "Hidden waterfalls by 4×4", "/things-to-do/falls"],
  ["ella-main", "Tea hills", "Guest name", "UK", "Day 4 · Ella", "Train through the tea hills", "The Classic", "/trips/the-classic"],
  ["yala-main", "Wildlife", "Guest name", "Germany", "Day 6 · Yala", "A leopard on the rock at sunrise", "The Classic", "/trips/the-classic"],
  ["galle-main", "Beach", "Guest name", "Australia", "Day 7 · Galle", "Sunset on the fort walls", "The Classic", "/trips/the-classic"],
  ["sigiriya-main", "Culture", "Guest name", "USA", "Day 2 · Sigiriya", "Top of the rock before the heat", "The Classic", "/trips/the-classic"],
  ["vid:hero-m", "Beach", "Our crew", "Elpitiya", "On the road · south coast", "Windows down, coast road", "The Full Island", "/trips/full-island"],
  ["mirissa-main", "Wildlife", "Guest name", "Netherlands", "Day 12 · Mirissa", "Blue whales at dawn", "The Full Island", "/trips/full-island"],
  ["philosophy_tea_train_v2", "Tea hills", "Guest name", "India", "Day 5 · Ella", "The open train door", "Deep Dive", "/trips/deep-dive"],
  ["kandy-main", "Culture", "Guest name", "France", "Day 3 · Kandy", "Drums at the temple", "Deep Dive", "/trips/deep-dive"],
  ["hero_coast", "Beach", "Guest name", "Canada", "Day 9 · south coast", "A quiet beach, nobody else", "The Full Island", "/trips/full-island"],
  ["suv", "Adventure", "Our crew", "Elpitiya", "Day trip · 4×4", "Off the tar road", "Hidden waterfalls by 4×4", "/things-to-do/falls"],
  ["hero_tea_estate", "Tea hills", "Guest name", "Japan", "Day 3 · tea country", "Tea with a local family", "Quick Taste", "/trips/quick-taste"],
];
const F = ["All", "Wildlife", "Beach", "Tea hills", "Culture", "Adventure", "Videos"];
const poster = (m: string) => (m === "vid:hero-m" ? "/vid/hero-poster-m.jpg" : m.startsWith("vid:") ? `/vid/${m.slice(4)}-poster.jpg` : `/img/${m}.jpg`);
const Play = ({ s = 13 }: { s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>;

/** Real trips (mockup #real): filter chips and a square photo grid (3 across on phones, 6 on computers). A tap opens the post. */
export function RealTrips() {
  const [f, setF] = useState("All"), [open, setOpen] = useState<number | null>(null);
  const L = RT.filter((r) => f === "All" || (f === "Videos" ? r[0].startsWith("vid:") : r[1] === f));
  const r = open === null ? null : L[open];
  return (
    <div>
      <div role="group" aria-label="Filter real trips" className="-mx-4 mt-3.5 flex gap-2 overflow-x-auto p-0.5 px-4 [scrollbar-width:none] sm:mx-0 sm:mt-5 sm:px-0.5">
        {F.map((k) => <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)} className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-[13px] text-[14px] font-medium sm:min-h-[44px] sm:px-4 sm:text-[14.5px] ${f === k ? "bg-ink text-white" : "bg-card"}`}>{k}</button>)}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-[3px] sm:mt-4 sm:grid-cols-6 sm:gap-1.5">
        {L.map((p, i) => (
          <button key={p[0]} type="button" onClick={() => setOpen(i)} aria-label={`${p[4]}: ${p[5]}${p[0].startsWith("vid:") ? " (video)" : ""}`} className="relative aspect-square overflow-hidden rounded-[10px] bg-[#26261F] sm:rounded-[14px]">
            <Image src={poster(p[0])} alt="" fill sizes="(min-width: 600px) 16vw, 33vw" className="object-cover transition-transform duration-300 hover:scale-[1.04]" />
            {p[0].startsWith("vid:") && <span aria-hidden className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-[rgba(20,20,15,.55)] text-white"><Play /></span>}
          </button>))}
        {!L.length && <p className="col-span-full text-mute">No posts here yet.</p>}
      </div>
      <p className="mt-3 text-[14px] text-mute">Placeholder photos and captions. Real guest photos go here, shared with each guest&apos;s permission.</p>
      <Sheet open={!!r} onClose={() => setOpen(null)} title="Real trips">
        {r && <div className="grid gap-3">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-[#26261F]">
            {r[0].startsWith("vid:") ? <video src={`/vid/${r[0].slice(4)}.mp4`} poster={poster(r[0])} controls playsInline className="absolute inset-0 size-full object-cover" /> : <Image src={poster(r[0])} alt={r[5]} fill sizes="560px" className="object-cover" />}
            <span className="absolute left-3 top-3 rounded-full bg-ink/65 px-2.5 py-1 text-[14px] text-white">Placeholder</span>
          </div>
          <p className="text-[14px] text-mute">{r[2]} · {r[3]} · {r[4]}</p>
          <b className="text-[20px] font-medium leading-tight">{r[5]}</b>
          <Link href={r[7]} className="flex min-h-[48px] items-center justify-between rounded-2xl bg-page px-4"><span><span className="block text-[14px] text-mute">Seen on</span><b className="font-medium">{r[6]}</b></span><Icon name="chev" /></Link>
        </div>}
      </Sheet>
    </div>
  );
}

/** "From the road" (mockup #crew .proof, moved under Real trips): short clips, each with the trip it comes from. */
export function FromTheRoad() {
  const V: [string, string, string, string, string, string][] = [
    ["mirissa-main", "Guest clip", "Mirissa, at sea", "Country · trip length · placeholder", "Meet a blue whale at dawn", "/things-to-do/whales"],
    ["suv", "Our film", "4×4, jungle track", "Our own footage", "Hidden waterfalls by 4×4", "/things-to-do/falls"],
    ["yala-main", "Guest clip", "Yala, at sunrise", "Country · trip length · placeholder", "Spot a leopard at sunrise", "/things-to-do/yala"],
    ["ella-main", "Our film", "Kandy to Ella by train", "Drone and phone footage", "The Classic", "/trips/the-classic"],
  ];
  return (
    <div>
      <h3 className="mb-1.5 mt-8 text-center text-[clamp(22px,2.4vw,28px)] font-medium leading-[1.15] tracking-[-0.025em] sm:mb-[18px] sm:mt-14">From the road</h3>
      <p className="mx-auto max-w-[52ch] text-center text-[14px] text-mute sm:text-base">Short clips filmed by our guests, plus our own films. Tap one to see the trip it comes from.</p>
      <div className="-mx-4 mt-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-1.5 [scrollbar-width:none] sm:mx-0 sm:mt-[50px] sm:px-0">
        {V.map(([img, k, t, s, seen, href]) => (
          <article key={t} className="grid shrink-0 basis-[min(72%,290px)] snap-start gap-2.5 rounded-[26px] bg-card p-2">
            <Link href={href} className="relative block aspect-[9/14] overflow-hidden rounded-[20px] bg-ink" aria-label={`${t}: see ${seen}`}>
              <Image src={`/img/${img}.jpg`} alt="" fill sizes="290px" className="object-cover" />
              <span className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-b from-transparent to-[rgba(20,20,15,.78)]" />
              <span className="absolute left-3 top-3 z-[1] rounded-full bg-white/90 px-[11px] py-[5px] text-[14px] font-medium text-ink">{k}</span>
              <span className="absolute inset-0 z-[1] m-auto grid size-[58px] place-items-center rounded-full bg-lime text-ink"><Play s={20} /></span>
              <span className="absolute inset-x-3.5 bottom-3.5 z-[1] grid gap-0.5 text-white"><b className="text-[17px] font-medium leading-tight">{t}</b><span className="text-[14px] text-[#e6e6dc]">{s}</span></span>
            </Link>
            <Link href={href} className="grid min-h-[48px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 rounded-2xl px-2.5 pb-2 pt-1.5 text-left hover:bg-tint">
              <span className="text-[14px] text-mute">Seen on</span><b className="col-start-1 text-[14.5px] font-medium leading-tight">{seen}</b><span className="col-start-2 row-span-2 row-start-1"><Icon name="chev" size={16} /></span>
            </Link>
          </article>))}
      </div>
      <div className="mx-auto mt-[22px] max-w-[640px] rounded-[22px] border-[1.5px] border-dashed border-sand px-5 py-[18px] text-center">
        <b className="font-medium">Guest reviews</b>
        <p className="mt-1 text-[14.5px] text-mute">Only real reviews go here, each with its source (Google or TripAdvisor) and a link. We have none to show yet.</p>
      </div>
    </div>
  );
}
