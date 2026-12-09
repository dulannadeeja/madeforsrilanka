"use client";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { cx } from "@/components/ui/cx";
import { kotiyaSvg, type Pose } from "./kotiya-svg";
import { wordTiming } from "./talk";

/**
 * Lively Kotiya (Dulan, 2026-12-09; DESIGN.md "Lively Kotiya"). One reaction at a time: a new cue cancels the last.
 * Everything here is transform and opacity. Confetti and hearts are made as plain DOM nodes (no re-render), live in a clipped,
 * click-through layer, and are removed when done. With "reduce motion" nothing moves.
 */
export type Reaction = "hello" | "ready" | "couples" | "friends" | "families" | "slow" | "solo";
/** `x`, `y`: where the tapped element is on screen (Kotiya looks that way); null = no look. */
export type Cue = { id: number; kind: Reaction | null; x: number | null; y: number | null };
export const NO_CUE: Cue = { id: 0, kind: null, x: null, y: null };

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ANIM: Partial<Record<Reaction, string>> = { ready: "kt-r-jump", families: "kt-r-jump", friends: "kt-r-dance", slow: "kt-r-sway" };
const HEART = `<svg viewBox="0 0 24 22" width="100%" height="100%"><path d="M12 21 C3 14 1 9 1 6.5 C1 3.5 3.4 1.5 6.2 1.5 C8.6 1.5 10.7 3 12 5 C13.3 3 15.4 1.5 17.8 1.5 C20.6 1.5 23 3.5 23 6.5 C23 9 21 14 12 21 Z" fill="#E46F5E" stroke="#14140F" stroke-width="1.6"/></svg>`;

/** The line, word by word. The whole line is in the live region once (screen readers); the animated words are hidden from them. A new line remounts it (key) and so restarts. */
export function TalkLine({ text, className }: { text: string; className?: string }) {
  const t = useMemo(() => wordTiming(text), [text]);
  return (
    <p className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{t.words.map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="kt-w" style={{ animationDelay: `${t.delays[i]}ms` }}>{w}</span></Fragment>)}</span>
    </p>
  );
}

export function KotiyaFigure({ pose, hops, active, cue, say, label, className }: { pose: Pose; hops: number; active: boolean; cue: Cue; say: string; label: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null), anim = useRef<HTMLDivElement>(null), fx = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]), firstSay = useRef(true);
  // A new prop pops in (the sparkles are in the drawing); not on the first draw, and not when only her face changes.
  const sig = `${pose.eyes}|${pose.mouth}|${pose.tilt}|${pose.prop}|${pose.low}`;
  const [st, setSt] = useState({ sig, prop: pose.prop, pop: false });
  if (st.sig !== sig) setSt({ sig, prop: pose.prop, pop: active && st.prop !== pose.prop });
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `sig` stands for the pose fields
  const html = useMemo(() => kotiyaSvg(pose, false, st.pop), [sig, st.pop]);

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const stop = () => {
    timers.current.forEach(clearTimeout); timers.current = [];
    const r = root.current; if (!r) return;
    anim.current?.setAttribute("class", "size-full"); fx.current?.replaceChildren();
    r.classList.remove("kt-waving");
  };
  useEffect(() => stop, []);

  // Her mouth opens and closes while the line shows (CSS toggles two mouth shapes every 140 ms).
  useEffect(() => {
    if (firstSay.current) { firstSay.current = false; return; }
    const r = root.current; if (!active || !r || reduced()) return;
    const ms = wordTiming(say).total;
    r.classList.add("kt-talking");
    const id = window.setTimeout(() => r.classList.remove("kt-talking"), ms + 120);
    return () => { clearTimeout(id); r.classList.remove("kt-talking"); };
  }, [say, active]);

  // A cue: look, then one reaction.
  useEffect(() => {
    const r = root.current, a = anim.current, f = fx.current;
    if (!active || !r || !a || !f || cue.id === 0 || reduced()) return;
    stop();
    // Look at the pick: the head turns up to 8 degrees, the eyes shift; both ease back after about 1.2 s.
    if (cue.x !== null && cue.y !== null) {
      const b = r.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (cue.x - (b.left + b.width / 2)) / (innerWidth / 2)));
      const s = dx < 0 ? -1 : 1, m = Math.max(0.4, Math.abs(dx)) * s;
      void r.offsetWidth; // the new drawing is already in: start the move from rest
      r.style.setProperty("--kturn", `${(m * 8).toFixed(1)}deg`);
      r.style.setProperty("--kgx", `${(m * 6).toFixed(1)}px`);
      r.style.setProperty("--kgy", cue.y > b.top + b.height / 2 ? "2px" : "-2px");
      later(() => { r.style.setProperty("--kturn", "0deg"); r.style.setProperty("--kgx", "0px"); r.style.setProperty("--kgy", "0px"); }, 1200);
    }
    const kind = cue.kind; if (!kind) return;
    const cls = ANIM[kind]; if (cls) { void a.offsetWidth; a.setAttribute("class", `size-full ${cls}`); later(() => a.setAttribute("class", "size-full"), 1000); }
    if (kind === "solo" || kind === "hello") { r.classList.add("kt-waving", "kt-waved"); later(() => r.classList.remove("kt-waving"), 1900); }
    const node = (c: string, st: Record<string, string>, html?: string) => { const e = document.createElement("span"); e.className = c; Object.entries(st).forEach(([k, v]) => e.style.setProperty(k, v)); if (html) e.innerHTML = html; f.append(e); };
    if (kind === "couples") {
      const n = 2 + Math.round(Math.random());
      for (let i = 0; i < n; i++) node("kt-heart", { "--hx": `${(i - (n - 1) / 2) * 26 + (Math.random() * 10 - 5)}px`, "animation-delay": `${i * 220}ms` }, HEART);
      later(() => f.replaceChildren(), 1400 + n * 220 + 100);
    }
    if (kind === "ready") {
      const n = 12 + Math.round(Math.random() * 4);
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2 + Math.random() * 0.5, d = 50 + Math.random() * 60, lime = i % 3 !== 0;
        node(cx("kt-confetti", lime ? "kt-c-lime" : "kt-c-ink", i % 4 === 0 && "kt-c-round"), { "--dx": `${(Math.cos(ang) * d).toFixed(0)}px`, "--dy": `${(Math.sin(ang) * d * 0.8 - 30).toFixed(0)}px`, "--cr": `${Math.round(Math.random() * 360 - 180)}deg`, "animation-delay": `${Math.round(Math.random() * 60)}ms` });
      }
      later(() => f.replaceChildren(), 1000);
    }
  }, [cue, active]);

  return (
    <div ref={root} className={cx("relative", className)}>
      <div ref={anim} className="size-full">
        <span key={hops} role="img" aria-label={label} className={cx("kt block size-full", hops > 0 && "kt-hop")} dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      <div ref={fx} aria-hidden className="pointer-events-none absolute -inset-[55%] z-10 overflow-hidden" />
    </div>
  );
}
