"use client";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/Button";

const KEY = "mfsl-dream";
const listeners = new Set<() => void>();
function subscribe(l: () => void) { listeners.add(l); window.addEventListener("storage", l); return () => { listeners.delete(l); window.removeEventListener("storage", l); }; }
function read() { try { return localStorage.getItem(KEY) ?? "[]"; } catch { return "[]"; } }
function parse(r: string): string[] { try { const v = JSON.parse(r); return Array.isArray(v) ? v : []; } catch { return []; } }
type Dream = { key: string; title: string; line: string; image: string };
/** "How do you want to feel?" Save the ones that call you (kept in this browser only). */
export function DreamBoard({ dream }: { dream: Dream[] }) {
  const t = useTranslations("DreamBoard");
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const saved: string[] = parse(raw);
  const toggle = (k: string) => { const n = saved.includes(k) ? saved.filter((x) => x !== k) : [...saved, k]; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* private mode */ } listeners.forEach((l) => l()); };
  const titles = dream.filter((d) => saved.includes(d.key)).map((d) => d.title);
  const href = `/plan${saved.length ? `?feel=${saved.join(",")}` : ""}`;
  return (
    <div className="mt-4 sm:mt-6">
      {/* mockup dreamUI: a swipe row on phones (42% cards), 4 across from 600 px */}
      <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-2.5 sm:overflow-visible sm:px-0">
        {dream.map((d) => { const on = saved.includes(d.key); return (
          <button key={d.key} type="button" aria-pressed={on} onClick={() => toggle(d.key)} className={`relative aspect-[3/4] shrink-0 basis-[42%] snap-start overflow-hidden rounded-[18px] bg-[#26261F] text-left text-white sm:basis-auto sm:rounded-[22px] ${on ? "shadow-[0_0_0_3px_var(--color-lime)]" : ""}`}>
            <Image src={`/img/${d.image}.jpg`} alt="" fill sizes="(min-width: 600px) 25vw, 42vw" className="object-cover" />
            <span className="absolute inset-x-0 bottom-0 top-[45%] bg-gradient-to-b from-transparent to-[rgba(20,20,15,.82)]" />
            <span aria-hidden className={`absolute right-2 top-2 grid size-[34px] place-items-center rounded-full text-[17px] leading-none backdrop-blur-md sm:right-2.5 sm:top-2.5 sm:size-10 sm:text-[20px] ${on ? "bg-lime text-[#E0463B]" : "bg-[rgba(20,20,15,.45)] text-white"}`}>{on ? "♥" : "♡"}</span>
            <span className="absolute bottom-2.5 left-2.5 right-3 z-[1] grid gap-0.5 sm:bottom-[13px] sm:left-3.5"><b className="text-[17px] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[21px]">{d.title}</b><small className="text-[14px] text-[#E8E8DE] sm:max-[899px]:hidden">{d.line}</small></span>
            <span className="sr-only">{on ? t("saved") : t("save")}</span>
          </button>); })}
      </div>
      <div aria-live="polite" className={`mt-3.5 flex min-h-[76px] flex-wrap items-center gap-2.5 rounded-[20px] px-3 py-2.5 sm:flex-nowrap sm:gap-3.5 sm:rounded-[24px] sm:px-3.5 sm:py-3 ${saved.length ? "bg-lime" : "bg-page"}`}>
        {saved.length ? <>
          <div className="grid min-w-0 flex-1 gap-0.5"><b className="text-[16px] font-semibold">{t("yourDream", { list: titles.join(" · ") })}</b><span className="text-[14px] text-[#3A3A32]">{t("plans")}</span></div>
          <ButtonLink href={href} variant="ink" chevron className="max-sm:w-full">{t("planDream")}</ButtonLink>
        </> : <span className="mx-auto text-[15px] text-mute">{t("tap")}</span>}
      </div>
      {/* "Not sure where to start?" (mockup #kotiya .kt-solo) */}
      <div className="mx-auto mt-5 max-w-[760px] rounded-[24px] bg-lime p-3.5 sm:rounded-[28px] sm:p-[22px]">
        <div className="flex items-end gap-2.5 sm:items-center sm:gap-3.5">
          <span className="w-16 shrink-0 rounded-[14px] bg-page p-[5px] sm:w-[120px] sm:rounded-[24px] sm:p-2.5"><Image src="/img/kotiya-head.svg" alt="" width={110} height={110} className="h-auto w-full" /></span>
          <div className="min-w-0 rounded-[24px_24px_24px_6px] bg-white px-3.5 py-3 sm:px-5 sm:py-[18px]">
            <h2 className="text-[19px] font-medium leading-tight tracking-[-0.02em] sm:text-[clamp(24px,2.6vw,36px)]">{t("notSure")}</h2>
            <p className="mt-1 text-[14px] leading-[1.45] text-[#3A3A32] sm:mt-2.5 sm:text-[16.5px]">{t("quick")}</p>
            <ButtonLink href={href} variant="ink" large chevron className="mt-3.5">{t("plan")}</ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
