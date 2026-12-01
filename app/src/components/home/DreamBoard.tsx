"use client";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui/Button";

const KEY = "mfsl-dream";
const listeners = new Set<() => void>();
function subscribe(l: () => void) { listeners.add(l); window.addEventListener("storage", l); return () => { listeners.delete(l); window.removeEventListener("storage", l); }; }
function read() { try { return localStorage.getItem(KEY) ?? "[]"; } catch { return "[]"; } }
function parse(r: string): string[] { try { const v = JSON.parse(r); return Array.isArray(v) ? v : []; } catch { return []; } }
type Dream = { key: string; title: string; line: string; image: string };
/** "How do you want to feel?" Save the ones that call you (kept in this browser only). */
export function DreamBoard({ dream }: { dream: Dream[] }) {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const saved: string[] = parse(raw);
  const toggle = (k: string) => { const n = saved.includes(k) ? saved.filter((x) => x !== k) : [...saved, k]; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* private mode */ } listeners.forEach((l) => l()); };
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {dream.map((d) => (
          <button key={d.key} type="button" aria-pressed={saved.includes(d.key)} onClick={() => toggle(d.key)} className="relative aspect-[4/5] overflow-hidden rounded-[20px] text-left text-white">
            <Image src={`/img/${d.image}.jpg`} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
            <span className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink/80" />
            <span className={`absolute right-3 top-3 grid size-11 place-items-center rounded-full text-lg ${saved.includes(d.key) ? "bg-lime text-ink" : "bg-white/85 text-ink"}`} aria-hidden>{saved.includes(d.key) ? "♥" : "♡"}</span>
            <span className="absolute bottom-3 left-3 right-3 grid"><b className="text-lead font-semibold">{d.title}</b><small className="text-small">{d.line}</small></span>
            <span className="sr-only">{saved.includes(d.key) ? "Saved" : "Save"}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-small text-mute">Tap a photo to save it. Kotiya plans the rest.</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-card p-4"><div><b className="font-semibold">Not sure where to start?</b><p>A few quick taps. Your trip and price. No sign-up.</p></div><ButtonLink href={`/plan${saved.length ? `?feel=${saved.join(",")}` : ""}`} chevron>Plan with Kotiya</ButtonLink></div>
    </div>
  );
}
