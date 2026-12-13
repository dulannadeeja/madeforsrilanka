"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Sheet } from "@/components/ui/Sheet";
import { Icon } from "@/components/ui/Icon";

/** Placeholder posts (mockup RT) until guests share theirs, with permission: [text key, image, filter, who, from, link]. The words are in messages (RealTrips.posts). */
const RT = [
  ["falls1", "vid:raptor", "adventure", "crew", "southcoast", "/things-to-do/ella-jeep"],
  ["ella", "ella-main", "tea", "guest", "uk", "/trips/the-classic"],
  ["yala", "yala-main", "wildlife", "guest", "germany", "/trips/the-classic"],
  ["galle", "galle-main", "beach", "guest", "australia", "/trips/the-classic"],
  ["sigiriya", "sigiriya-main", "culture", "guest", "usa", "/trips/the-classic"],
  ["coast", "vid:hero-m", "beach", "crew", "southcoast", "/trips/full-island"],
  ["mirissa", "mirissa-main", "wildlife", "guest", "netherlands", "/trips/full-island"],
  ["train", "philosophy_tea_train_v2", "tea", "guest", "india", "/trips/deep-dive"],
  ["kandy", "kandy-main", "culture", "guest", "france", "/trips/deep-dive"],
  ["beach", "hero_coast", "beach", "guest", "canada", "/trips/full-island"],
  ["falls2", "suv", "adventure", "crew", "southcoast", "/things-to-do/ella-jeep"],
  ["tea", "hero_tea_estate", "tea", "guest", "japan", "/trips/quick-taste"],
] as const;
const F = ["all", "wildlife", "beach", "tea", "culture", "adventure", "videos"] as const;
const poster = (m: string) => (m === "vid:hero-m" ? "/vid/hero-poster-m.jpg" : m.startsWith("vid:") ? `/vid/${m.slice(4)}-poster.jpg` : `/img/${m}.jpg`);
const Play = ({ s = 13 }: { s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>;

/** Real trips (mockup #real): filter chips and a square photo grid (3 across on phones, 6 on computers). A tap opens the post. */
export function RealTrips() {
  const t = useTranslations("RealTrips"), [f, setF] = useState<(typeof F)[number]>("all"), [open, setOpen] = useState<number | null>(null);
  const L = RT.filter((r) => f === "all" || (f === "videos" ? r[1].startsWith("vid:") : r[2] === f));
  const r = open === null ? null : L[open];
  return (
    <div>
      <div role="group" aria-label={t("filter")} className="-mx-4 mt-3.5 flex gap-2 overflow-x-auto p-0.5 px-4 [scrollbar-width:none] sm:mx-0 sm:mt-5 sm:px-0.5">
        {F.map((k) => <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)} className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-[13px] text-[14px] font-medium sm:min-h-[44px] sm:px-4 sm:text-[14.5px] ${f === k ? "bg-ink text-white" : "bg-card"}`}>{t(`filters.${k}`)}</button>)}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-[3px] sm:mt-4 sm:grid-cols-6 sm:gap-1.5">
        {L.map((p, i) => (
          <button key={p[0]} type="button" onClick={() => setOpen(i)} aria-label={((l) => (p[1].startsWith("vid:") ? t("video", { label: l }) : l))(t("postLabel", { when: t(`posts.${p[0]}.when`), caption: t(`posts.${p[0]}.caption`) }))} className="relative aspect-square overflow-hidden rounded-[10px] bg-[#26261F] sm:rounded-[14px]">
            <Image src={poster(p[1])} alt="" fill sizes="(min-width: 600px) 16vw, 33vw" className="object-cover transition-transform duration-300 hover:scale-[1.04]" />
            {p[1].startsWith("vid:") && <span aria-hidden className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-[rgba(20,20,15,.55)] text-white"><Play /></span>}
          </button>))}
        {!L.length && <p className="col-span-full text-mute">{t("none")}</p>}
      </div>
      <p className="mt-3 text-[14px] text-mute">{t("note")}</p>
      <Sheet open={!!r} onClose={() => setOpen(null)} title={t("title")}>
        {r && <div className="grid gap-3">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-[#26261F]">
            {r[1].startsWith("vid:") ? <video src={`/vid/${r[1].slice(4)}.mp4`} poster={poster(r[1])} controls playsInline className="absolute inset-0 size-full object-cover" /> : <Image src={poster(r[1])} alt={t(`posts.${r[0]}.caption`)} fill sizes="560px" className="object-cover" />}
            <span className="absolute left-3 top-3 rounded-full bg-ink/65 px-2.5 py-1 text-[14px] text-white">{t("placeholder")}</span>
          </div>
          <p className="text-[14px] text-mute">{t(`who.${r[3]}`)} · {t(`from.${r[4]}`)} · {t(`posts.${r[0]}.when`)}</p>
          <b className="text-[20px] font-medium leading-tight">{t(`posts.${r[0]}.caption`)}</b>
          <Link href={r[5]} className="flex min-h-[48px] items-center justify-between rounded-2xl bg-page px-4"><span><span className="block text-[14px] text-mute">{t("seenOn")}</span><b className="font-medium">{t(`posts.${r[0]}.seen`)}</b></span><Icon name="chev" /></Link>
        </div>}
      </Sheet>
    </div>
  );
}

/** "From the road" (mockup #crew .proof, moved under Real trips): short clips, each with the trip it comes from. */
export function FromTheRoad() {
  const t = useTranslations("RealTrips.road"), tr = useTranslations("RealTrips");
  const V = [
    ["whales", "mirissa-main", "guestClip", "/things-to-do/whales"],
    ["falls", "suv", "ourFilm", "/things-to-do/ella-jeep"],
    ["yala", "yala-main", "guestClip", "/things-to-do/yala"],
    ["train", "ella-main", "ourFilm", "/trips/the-classic"],
  ] as const;
  return (
    <div>
      <h3 className="mb-1.5 mt-8 text-center text-[clamp(22px,2.4vw,28px)] font-medium leading-[1.15] tracking-[-0.025em] sm:mb-[18px] sm:mt-14">{t("title")}</h3>
      <p className="mx-auto max-w-[52ch] text-center text-[14px] text-mute sm:text-base">{t("sub")}</p>
      <div className="-mx-4 mt-4 flex snap-x snap-mandatory scroll-px-4 gap-3.5 overflow-x-auto px-4 pb-1.5 [scrollbar-width:none] sm:mx-0 sm:mt-[50px] sm:px-0">
        {V.map(([id, img, k, href]) => (
          <article key={id} className="grid shrink-0 basis-[min(72%,290px)] snap-start gap-2.5 rounded-[26px] bg-card p-2">
            <Link href={href} className="relative block aspect-[9/14] overflow-hidden rounded-[20px] bg-ink" aria-label={t("see", { title: t(`clips.${id}.title`), seen: t(`clips.${id}.seen`) })}>
              <Image src={`/img/${img}.jpg`} alt="" fill sizes="290px" className="object-cover" />
              <span className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-b from-transparent to-[rgba(20,20,15,.78)]" />
              <span className="absolute left-3 top-3 z-[1] rounded-full bg-white/90 px-[11px] py-[5px] text-[14px] font-medium text-ink">{t(k)}</span>
              <span className="absolute inset-0 z-[1] m-auto grid size-[58px] place-items-center rounded-full bg-lime text-ink"><Play s={20} /></span>
              <span className="absolute inset-x-3.5 bottom-3.5 z-[1] grid gap-0.5 text-white"><b className="text-[17px] font-medium leading-tight">{t(`clips.${id}.title`)}</b><span className="text-[14px] text-[#e6e6dc]">{t(`clips.${id}.sub`)}</span></span>
            </Link>
            <Link href={href} className="grid min-h-[48px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 rounded-2xl px-2.5 pb-2 pt-1.5 text-left hover:bg-tint">
              <span className="text-[14px] text-mute">{tr("seenOn")}</span><b className="col-start-1 text-[14.5px] font-medium leading-tight">{t(`clips.${id}.seen`)}</b><span className="col-start-2 row-span-2 row-start-1"><Icon name="chev" size={16} /></span>
            </Link>
          </article>))}
      </div>
      <div className="mx-auto mt-[22px] max-w-[640px] rounded-[22px] border-[1.5px] border-dashed border-sand px-5 py-[18px] text-center">
        <b className="font-medium">{t("reviews")}</b>
        <p className="mt-1 text-[14.5px] text-mute">{t("reviewsNote")}</p>
      </div>
    </div>
  );
}
