"use client";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { useTranslations } from "next-intl";
import { useMonths } from "@/i18n/months";
import { useMoney } from "@/lib/pricing/useMoney";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";
import { MAX_FEELS, TRIP_FEELS, type Feel } from "@/lib/planner";
import { HOME_PILLS as SEASONS } from "@/lib/calendar";
type Season = keyof typeof SEASONS;
import type { HomeCard } from "@/lib/data/home-cards";
import { homePicks, openHomeTrip } from "./actions";
import type { Pose } from "./kotiya-svg";
import { KotiyaFigure, NO_CUE, TalkLine, type Cue, type Reaction } from "./KotiyaFigure";

type Who = { key: string; title: string; sub: string; say: string };
type When = Season | "none";

// Kotiya's pose for the last pick (DESIGN.md "Kotiya's stage", Dulan 2026-12-06). Props only from DESIGN.md section 5, 5 at most.
const POSE: Record<string, Pose> = {
  none: { eyes: "look", mouth: "flat", prop: "think", tilt: -7 },
  wild: { eyes: "look", mouth: "smile", prop: "bino", tilt: 3 },
  beach: { eyes: "happy", mouth: "open", prop: "shades", low: "wave", tilt: -4 },
  hist: { eyes: "look", mouth: "smile", prop: "hat", tilt: -5 },
  tea: { eyes: "happy", mouth: "smile", prop: "flower", tilt: 5 },
  adv: { eyes: "wide", mouth: "open", prop: "hat", tilt: -6 },
  loc: { eyes: "happy", mouth: "open", prop: "food", tilt: 4 },
  friends: { eyes: "wide", mouth: "open", prop: "shades", tilt: 6 },
  couples: { eyes: "happy", mouth: "smile", prop: "flower", tilt: -6 },
  honeymoon: { eyes: "happy", mouth: "open", prop: "flower", tilt: 6 },
  ayur: { eyes: "sleepy", mouth: "smile", prop: "flower", tilt: 4 },
  families: { eyes: "open", mouth: "open", prop: "bino", tilt: 5 },
  slow: { eyes: "sleepy", mouth: "smile", tilt: -3 },
  solo: { eyes: "look", mouth: "smile", prop: "hat", tilt: 4 },
  season: { eyes: "happy", mouth: "open", tilt: -4 },
  unsure: { eyes: "look", mouth: "flat", prop: "think", tilt: -8 },
};
const TILES = TRIP_FEELS.map(([key]) => key);
// The 2-column layout follows the width, not the device (Dulan, 2026-12-09): 900 px and up, touch or mouse; the same query as the `lap` variant in globals.css.
const LAP = "(min-width:900px)";
const useLaptop = () => useSyncExternalStore(
  (cb) => { const m = matchMedia(LAP); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
  () => matchMedia(LAP).matches, () => false);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// The price shown is for the group picked (Dulan, 2026-12-30, switchover S6): Solo for 1, Families 2 adults + 1 child (sample age 8), else 2.
const GROUP_REACTION: Record<string, Reaction> = { couples: "couples", honeymoon: "couples", friends: "friends", families: "families", slow: "slow", solo: "solo" };
const GROUP_PRICE: Record<string, "one" | "family"> = { solo: "one", families: "family" };

/**
 * "Plan your kind of trip", Kotiya leads (Dulan, 2026-12-07; mockup kindUI; DESIGN.md "Kotiya leads").
 * Kotiya's card (pose and line follow the last pick) sticks to the top while you pick, and the site header hides then;
 * the 3 questions (1–2 "what calls you" photos; group rows and season optional); then Kotiya's picks: Kotiya 2.0's options
 * (switchover S6, lib/data/home-cards.ts) as tickets, priced for the group picked; a tap saves the plan and opens Your trip. Phones swipe them, computers show Best fit in the middle.
 * Laptops (Dulan, 2026-12-09): see the `lap` blocks. While the section is on screen, the "Talk to us" pill drops its Kotiya head (body[data-kzone]). Kotiya's lines (PlanKind.say) are DRAFT.
 */
export function PlanKind({ who }: { who: Who[] }) {
  const t = useTranslations("PlanKind"), months = useMonths(), tp = useTranslations("Plan"), tr = useTranslations("Kotiya2"), ty = useTranslations("YourTrip"), formatMoney = useMoney(); // prices in the visitor's currency
  const [k, setK] = useState<string | null>(null), [fs, setFs] = useState<Feel[]>([]), [when, setWhen] = useState<When | null>(null);
  const [last, setLast] = useState<"tile" | "who" | "when" | null>(null), [hops, setHops] = useState(0), [dot, setDot] = useState(0);
  // Kotiya explains a trip card once the picks are on screen (Dulan, 2026-12-07): the card in the middle on phones; on computers the Best fit, then the card pointed at.
  const [seePicks, setSeePicks] = useState(false), [point, setPoint] = useState<number | null>(null);
  const lap = useLaptop();
  // Lively Kotiya (Dulan, 2026-12-09): a cue per pick (where it was tapped, and a reaction); one hello when the section first shows; one sparkle on the picks tick.
  const [cue, setCue] = useState<Cue>(NO_CUE), [spark, setSpark] = useState(false), cueN = useRef(0), sparked = useRef(false);
  const w = who.find((x) => x.key === k), season = when && when !== "none" ? when : null;
  // Kotiya 2.0 plans on the server (switchover S6); a reply shows only while its picks are the picks shown now.
  const ask = fs.length || k || season ? JSON.stringify({ feel: fs, who: k, when: season }) : "";
  const [got, setGot] = useState<{ ask: string; cards: HomeCard[] } | null>(null);
  useEffect(() => {
    if (!ask) return;
    let live = true; // a reply for older picks is dropped
    // New cards start at the first one (review 2026-12-30): the dots and Kotiya's line follow.
    const show = (cards: HomeCard[]) => { if (!live) return; setGot({ ask, cards }); setDot(0); setPoint(null); picks.current?.scrollTo({ left: 0 }); };
    const id = setTimeout(() => homePicks(JSON.parse(ask)).then((c) => show(c ?? []), () => show([])), 150);
    return () => { live = false; clearTimeout(id); };
  }, [ask]);
  // While Kotiya plans new picks, the last cards stay, dimmed and not tappable, so the page does not jump (review 2026-12-30).
  const results = ask && got ? got.cards : [], stale = !!got && got.ask !== ask, none = !!ask && got?.ask === ask && !got.cards.length;
  const name = (f: Feel) => tp(`feel.${f}.name`);

  // After a pick is cleared, Kotiya answers the pick still standing.
  const standing = (f: Feel[], g: string | null, s: When | null) => (f.length ? "tile" : g ? "who" : s ? "when" : null);
  const pick = (f: Feel[], g: string | null, s: When | null, mine: "tile" | "who" | "when", on: boolean, el?: HTMLElement) => {
    setFs(f); setK(g); setWhen(s); setLast(on ? mine : standing(f, g, s)); setHops((h) => h + 1); setDot(0); setPoint(null);
    // The pick that makes the trips appear plays "Trips ready"; a group pick plays its own reaction; a new pick replaces the last reaction.
    const had = !!(fs.length || k || season), will = !!(f.length || g || (s && s !== "none"));
    const kind: Reaction | null = !had && will ? "ready" : on && mine === "who" && g && g in GROUP_REACTION ? GROUP_REACTION[g] : null;
    const r = el?.getBoundingClientRect();
    setCue({ id: ++cueN.current, kind, x: r ? r.left + r.width / 2 : null, y: r ? r.top + r.height / 2 : null });
    if (kind === "ready" && !sparked.current) { sparked.current = true; setSpark(true); }
  };
  // 1 or 2 feelings: a third tap drops the oldest.
  const toggle = (x: Feel, el: HTMLElement) => { const on = !fs.includes(x); pick(on ? [...fs, x].slice(-MAX_FEELS) : fs.filter((y) => y !== x), k, when, "tile", on, el); };

  let say = t("say.none"), key = "none";
  if (last === "tile" && fs.length) {
    if (fs.length === 3) {
      // Three feelings (Dulan, 2026-12-10), in tile order.
      const [a, b, c] = [...fs].sort((x, y) => TILES.indexOf(x) - TILES.indexOf(y));
      say = t("say.three", { A: cap(t(`say.frag.${a}`)), b: t(`say.frag.${b}`), c: t(`say.frag.${c}`) });
    } else if (fs.length === 2) {
      const [a, b] = [...fs].sort((x, y) => TILES.indexOf(x) - TILES.indexOf(y));
      say = t(`say.pair${(TILES.indexOf(a) * 3 + TILES.indexOf(b)) % 3}` as "say.pair0", { A: cap(t(`say.frag.${a}`)), a: t(`say.frag.${a}`), b: t(`say.frag.${b}`) });
    } else say = t(`say.tile.${fs[0]}`);
    key = fs[fs.length - 1];
  } else if (last === "who" && w) { say = w.say; key = w.key; }
  else if (last === "when" && when) { say = t(`say.when.${when}`); key = when === "none" ? "unsure" : "season"; }
  const p = POSE[key] ?? POSE.none, excited = results.length > 0 && p.eyes !== "sleepy" && p.prop !== "shades";
  const pose: Pose = excited ? { ...p, eyes: "wide", mouth: "open" } : p;
  const n = !fs.length ? 1 : !k ? 2 : !when ? 3 : 0;
  let label = results.length && !n ? t("ready") : t("stepOf", { n: n || 3, q: t(`step${n || 3}` as "step1") });
  // Laptops show all 3 questions at once, so the label does not repeat the question (Dulan, 2026-12-09).
  const lapLabel = results.length && !n ? t("ready") : t("stepShort", { n: n || 3 });
  // Kotiya 2.0's first option is its best; the others follow in its order.
  const best = results[0], sides = results.slice(1);
  const shown = results, at = point ?? dot, card0 = seePicks && !lap ? shown[at] : undefined; // laptops: Kotiya does not explain each card
  if (card0) {
    say = t("explainFallback", { name: card0.name, nights: card0.nights });
    label = t("tripOf", { i: at + 1, n: shown.length, role: ty("role", { role: card0.role }) });
  }

  // Phones and tablets: the header slides away for the whole section, from its top to its end (Dulan, 2026-12-09), so it never covers Kotiya.
  // While any of the section is on screen, the pill drops Kotiya.
  const box = useRef<HTMLDivElement>(null), guide = useRef<HTMLDivElement>(null), picks = useRef<HTMLDivElement>(null), checkRef = useRef(() => {});
  useEffect(() => {
    const check = () => {
      const b = box.current?.getBoundingClientRect(), g = guide.current?.getBoundingClientRect(), d = document.body.dataset;
      const sec = (box.current?.closest("section") ?? box.current)?.getBoundingClientRect();
      const H = document.querySelector("header")?.offsetHeight ?? 0;
      // Laptops have no sticky top card: the header stays (Dulan, 2026-12-09).
      const stuck = !lap && !!sec && sec.top <= H && sec.bottom > H, zone = !!b && b.top < innerHeight && b.bottom > 0;
      if (stuck) d.kguide = ""; else delete d.kguide;
      if (zone) d.kzone = ""; else delete d.kzone;
      // The picks count as on screen once their row reaches the middle of the screen and still shows below Kotiya.
      const pr = picks.current?.getBoundingClientRect();
      setSeePicks(!lap && !!pr && !!g && pr.top < innerHeight * 0.6 && pr.bottom > g.bottom + 40);
    };
    checkRef.current = check;
    check(); addEventListener("scroll", check, { passive: true }); addEventListener("resize", check);
    return () => { removeEventListener("scroll", check); removeEventListener("resize", check); delete document.body.dataset.kguide; delete document.body.dataset.kzone; };
  }, [lap]);
  // Hello wave, once, the first time the section comes on screen.
  useEffect(() => {
    const el = box.current; if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); setCue((c) => (c.id === 0 ? { id: ++cueN.current, kind: "hello", x: null, y: null } : c)); } }, { threshold: 0.3 });
    io.observe(el); return () => io.disconnect();
  }, []);
  // The section grows or shrinks when the picks come or go: check again.
  useEffect(() => checkRef.current(), [results.length]);
  // Phones: the dot of the card in the middle of the row.
  const onSwipe = () => {
    const row = picks.current; if (!row) return;
    setPoint(null);
    const mid = row.scrollLeft + row.clientWidth / 2, cards = [...row.children] as HTMLElement[];
    setDot(cards.reduce((a, c, i) => (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(cards[a].offsetLeft + cards[a].offsetWidth / 2 - mid) ? i : a), 0));
  };
  const goDot = (i: number) => {
    const row = picks.current, c = row?.children[i] as HTMLElement | undefined;
    if (row && c) row.scrollTo({ left: c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  // The season goes as its first month, as the cards were planned (Dulan 2026-12-30).
  const q = [k && `who=${k}`, fs.length && `feel=${fs.join(",")}`, season && `mon=${SEASONS[season][0]}`].filter(Boolean).join("&");
  const group = k ? GROUP_PRICE[k] : undefined;
  const q3 = (num: number, label: string, hint: string) => (
    <h3 className="mb-2.5 flex flex-wrap items-baseline gap-x-2 text-[19px] font-medium tracking-[-0.015em] lap:mb-1.5 lap:gap-x-3 lap:text-[28px] lap:tracking-[-0.02em]">
      <span className="grid size-7 shrink-0 place-items-center self-center rounded-full bg-ink text-[14px] text-white lap:hidden">{num}</span>
      <span aria-hidden className="hidden text-[14px] font-medium tracking-normal text-mute lap:inline">{`0${num}`}</span>{label}
      <small className="text-[14px] font-normal text-mute lap:text-[16px]">{hint}</small>
    </h3>);
  // Group pictures of Kotiya, drawn by the mockup (public/img/kotiya-<key>.svg). Decorative.
  // eslint-disable-next-line @next/next/no-img-element
  const pic = (x: string) => <img src={`/img/kotiya-${x}.svg`} alt="" className="block size-full object-contain" />;

  const card = (r: HomeCard, pos: "best" | 0 | 1, i: number) => {
    const big = pos === "best";
    // A tap plans the same picks again (the same result), saves it and opens Your trip (switchover S6).
    return (
      <form key={i} action={openHomeTrip} style={{ animationDelay: `${i * 80}ms` }}
        className={cx("kt-fade relative flex shrink-0 basis-[82%] snap-center sm:basis-[48%] min-[860px]:basis-auto min-[860px]:row-start-1",
          big && "min-[860px]:col-start-2 min-[860px]:mb-3.5", pos === 0 && "min-[860px]:col-start-1", pos === 1 && "min-[860px]:col-start-3")}>
        <input type="hidden" name="pick" value={got?.ask ?? ""} /><input type="hidden" name="o" value={i} /><input type="hidden" name="sig" value={r.sig} />
        <CardButton stale={stale} onPoint={() => setPoint(i)}
          className={cx("flex w-full flex-col rounded-[22px] bg-card text-left transition-opacity disabled:opacity-60",
            big ? "shadow-[inset_0_0_0_2px_var(--color-forest)]" : "shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1.5px_var(--color-ink)]")}>
        <span className={cx("relative block h-[170px] w-full overflow-hidden rounded-t-[22px] bg-page", big && "min-[860px]:h-[240px]")}>
          {r.photo && <Image src={r.photo} alt="" fill sizes="(min-width: 860px) 36vw, 82vw" className="object-cover" />}
          <span className={cx("absolute left-3 top-3 rounded-full px-3 py-0.5 text-[14px] font-semibold shadow-[inset_0_0_0_1px_var(--color-ink)]", big ? "bg-lime" : "bg-card")}>{ty("role", { role: r.role })}</span>
          {r.photo && <span className="absolute bottom-2 right-3 rounded-full bg-card/85 px-2 text-[14px] text-mute">{tp("samplePhoto")}</span>}
        </span>
        <span aria-hidden className="relative block w-full border-t-2 border-dashed border-line before:absolute before:-left-2 before:-top-[9px] before:size-4 before:rounded-full before:bg-page after:absolute after:-right-2 after:-top-[9px] after:size-4 after:rounded-full after:bg-page" />
        <span className="flex w-full flex-1 flex-col gap-2.5 px-[18px] pb-4 pt-3.5">
          <b className={cx("text-[20px] font-semibold leading-tight tracking-[-0.015em]", big && "min-[860px]:text-[26px]")}>{r.name}
            <small className="mt-0.5 block text-[14px] font-normal tracking-normal text-mute">{t("nights", { nights: r.nights })}</small></b>
          <span className="text-[15px] leading-snug text-mute">{r.plainLine}</span>
          {r.reasons.map((y, j) => (
            <span key={j} className="flex items-start gap-2 text-[15px] leading-snug">
              <span className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-lime"><Icon name="tick" size={12} /></span>{tr(`reason.${y.key}` as "reason.tiles", y.params as never)}
            </span>))}
          <span className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-2.5 text-[14px] text-mute">{t("fromLabel")}
            <strong className="whitespace-nowrap text-[22px] font-semibold tracking-[-0.02em] text-ink tabular-nums">{formatMoney(r.total)}</strong>{t("forGroup", { group: group ?? "two" })}</span>
        </span>
        </CardButton>
      </form>);
  };

  // No card behind Kotiya (Dulan, 2026-12-07): she and her white bubble sit on the stone page; a full-width stone strip (the same stone as the section, so unseen at rest) stays behind them, so nothing shows through while the card sticks.
  return (
    <div ref={box} className="mt-5 grid gap-3.5 text-left sm:mt-7 lap:mt-12">
      {/* Kotiya sticks only while the questions pass under her (Dulan, 2026-12-07): this box ends with them, so she then scrolls with her picks as one page. */}
      <div className="grid gap-3.5 lap:grid-cols-[4fr_8fr] lap:items-start lap:gap-x-[clamp(40px,5.6vw,72px)] lap:gap-y-0 min-[1180px]:lap:grid-cols-[5fr_7fr]">
      {/* Laptops and bigger (Dulan, 2026-12-09; mockup e-by-screen.html, direction B): Kotiya's column stays put on the left while the questions scroll. */}
      <aside aria-label={t("kotiya")} className="sticky top-[104px] hidden lap:col-start-1 lap:row-start-1 lap:block">
        <div className="flex min-h-11 items-center gap-3.5 text-[14px] text-mute">{lapLabel}
          <span aria-hidden className="flex gap-1.5">{[fs.length > 0, !!k, when !== null].map((d, i) => <i key={i} className={cx("size-2 rounded-full transition-colors duration-200", d ? "bg-ink" : "bg-sand")} />)}</span></div>
        <div aria-live="polite" className="mt-4 min-h-[4.6em]"><TalkLine key={say} text={say} className="text-[30px] font-medium leading-[1.12] tracking-[-0.02em] min-[1024px]:text-[36px] min-[1180px]:text-[40px]" /></div>
        <div className="relative ml-1 mt-7 w-[180px]">
          <KotiyaFigure pose={pose} hops={hops} active={lap} cue={cue} say={say} label={t("kotiya")} className="size-[180px]" />
          <span aria-hidden className="absolute inset-x-[10%] -bottom-2.5 -z-10 h-7 rounded-full bg-tint shadow-[inset_0_0_0_1px_var(--color-line)]" />
        </div>
        {best && <a href="#picks" className="mt-9 inline-flex min-h-11 items-center text-[16px] font-medium underline decoration-lime decoration-[3px] underline-offset-[5px]">{t("seePicks")}</a>}
      </aside>
      <div ref={guide} className="lap:hidden sticky [@media(max-height:599px)]:static top-0 z-[15] flex items-center gap-3 py-2.5 bg-page shadow-[0_0_0_100vmax_var(--color-page)] [clip-path:inset(0_-100vmax)] min-[860px]:gap-[18px] min-[860px]:py-3.5">
        <KotiyaFigure pose={pose} hops={hops} active={!lap} cue={cue} say={say} label={t("kotiya")} className="size-24 shrink-0 min-[860px]:size-[132px]" />
        <div className="relative flex-1 rounded-[18px] bg-card px-3.5 py-2.5 before:absolute before:-left-[7px] before:top-1/2 before:size-3.5 before:-translate-y-1/2 before:rotate-45 before:bg-card min-[860px]:px-[22px] min-[860px]:py-4">
          <small className="block text-[14px] text-mute">{label}</small>
          <div aria-live="polite"><TalkLine key={say} text={say} className="mt-0.5 text-[17px] font-medium leading-[1.3] tracking-[-0.01em] min-[860px]:text-[22px]" /></div>
        </div>
      </div>

      <div className="grid gap-[22px] rounded-[24px] bg-card p-4 min-[860px]:px-6 min-[860px]:py-[22px] lap:col-start-2 lap:row-start-1 lap:gap-[72px] lap:rounded-none lap:bg-transparent lap:p-0">
        <div>
          {q3(1, t("step1"), t("step1Hint"))}
          <div role="group" aria-label={t("step1")} className="grid grid-cols-2 gap-2 min-[600px]:grid-cols-[repeat(3,minmax(0,220px))] min-[600px]:justify-center min-[600px]:gap-2.5 lap:mt-[22px] lap:justify-start lap:gap-3">
            {TRIP_FEELS.map(([key, image]) => { const on = fs.includes(key), wide = key === "ayur"; return (
              <button key={key} type="button" aria-pressed={on} onClick={(e) => toggle(key, e.currentTarget)}
                className={cx("relative overflow-hidden rounded-[16px] bg-[#26261F]",
                  // Ayurveda, the 7th tile, takes the whole last row (Dulan, 2026-12-10): about as tall as the others.
                  wide ? "col-span-2 aspect-[8/5] min-[600px]:col-span-3 min-[600px]:aspect-[3/1] lap:aspect-[12/5]" : "aspect-[4/5] min-[600px]:max-[900px]:aspect-square", " text-left text-white transition-transform duration-200 active:scale-[.97] motion-reduce:transition-none", on && "shadow-[0_0_0_3px_var(--color-ink)]")}>
                <Image src={`/img/${image}.jpg`} alt="" fill sizes={wide ? "(min-width: 600px) 680px, 100vw" : "(min-width: 600px) 220px, 50vw"} className="object-cover" />
                <span className="absolute inset-0 bg-gradient-to-t from-[rgb(20_20_15/.82)] to-transparent to-60%" />
                {on && <span aria-hidden className="absolute right-2 top-2 z-[1] grid size-[26px] place-items-center rounded-full bg-lime text-[14px] font-semibold text-ink">✓</span>}
                <span className="absolute inset-x-2.5 bottom-2.5 z-[1] grid gap-0.5 min-[860px]:inset-x-3">
                  <b className="text-[16px] font-medium leading-tight">{name(key)}</b>
                  <small className="text-[14px] leading-tight text-[#E8E8DE] min-[600px]:max-[900px]:hidden">{t(`dream.${key}`)}</small>
                </span>
              </button>); })}
          </div>
        </div>
        <div>
          {q3(2, t("step2"), t("step2Hint"))}
          <div role="group" aria-label={t("step2")} className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-2 min-[860px]:grid-cols-6 lap:mt-[22px] lap:grid-cols-1 lap:gap-2.5">
            {who.map((x) => { const on = x.key === k; return (
              <button key={x.key} type="button" aria-pressed={on} onClick={(e) => pick(fs, on ? null : x.key, when, "who", !on, e.currentTarget)}
                className={cx("flex min-h-[72px] items-center gap-3 rounded-[18px] py-2 pl-2 pr-3.5 text-left min-[860px]:flex-col min-[860px]:items-start min-[860px]:p-3 lap:min-h-[84px] lap:flex-row lap:items-center lap:gap-5 lap:py-2.5 lap:pl-2.5 lap:pr-5", on ? "bg-[color-mix(in_srgb,var(--color-lime)_22%,#fff)] shadow-[inset_0_0_0_2px_var(--color-ink)]" : "bg-page lap:bg-card lap:shadow-[inset_0_0_0_1px_var(--color-line)] lap:hover:shadow-[inset_0_0_0_1.5px_var(--color-sand)]")}>
                <span className="block h-14 w-[84px] shrink-0 min-[860px]:h-[84px] min-[860px]:w-full lap:h-16 lap:w-24 lap:rounded-[10px] lap:bg-tint">{pic(x.key)}</span>
                <span><b className="block text-[17px] font-medium leading-tight lap:text-[19px]">{x.title}</b><small className="block text-[14px] text-mute lap:mt-[3px] lap:text-[15.5px]">{x.sub}</small></span>
              </button>); })}
          </div>
        </div>
        <div>
          {q3(3, t("step3"), t("step3Hint"))}
          <div aria-hidden className="mt-[22px] hidden grid-cols-[repeat(12,minmax(0,1fr))] gap-0.5 overflow-x-auto [scrollbar-width:none] lap:grid">
            {Array.from({ length: 12 }, (_, m) => (
              <span key={m} className={cx("grid h-11 place-items-center rounded-[14px] text-[14px] font-medium transition-colors duration-300 motion-reduce:transition-none", season && (SEASONS[season] as readonly number[]).includes(m) ? "bg-lime text-ink" : "bg-tint text-mute")}>{months.short(m).charAt(0)}</span>))}
          </div>
          <div role="group" aria-label={t("step3")} className="flex flex-wrap gap-2 lap:mt-4 lap:gap-2.5">
            {([...Object.keys(SEASONS), "none"] as When[]).map((x) => { const on = x === when; return (
              <button key={x} type="button" aria-pressed={on} onClick={(e) => pick(fs, k, on ? null : x, "when", !on, e.currentTarget)}
                className={cx("inline-flex min-h-12 items-center rounded-full px-[18px] text-[16px] font-medium lap:px-[22px]", on ? "bg-ink text-white" : "bg-page lap:bg-card lap:shadow-[inset_0_0_0_1.5px_var(--color-sand)] lap:hover:bg-tint")}>{t(`when.${x}`)}</button>); })}
          </div>
        </div>
      </div>
      </div>

      {best && <div id="picks" className="grid scroll-mt-28 gap-3.5 lap:mt-14 lap:border-t lap:border-line lap:pt-14">
        <div className="mt-3.5 flex items-center gap-2.5">
          <span aria-hidden className={cx("relative grid size-9 place-items-center rounded-[12px] bg-lime shadow-[inset_0_0_0_2px_var(--color-ink)]", spark && "kt-tick")}><Icon name="tick" size={18} />
            {spark && [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y], i) => <i key={i} className="kt-tick-spk" style={{ "--dx": `${x * 22}px`, "--dy": `${y * 20}px`, animationDelay: `${300 + i * 60}ms` } as React.CSSProperties} />)}</span>
          <h3 className="text-[22px] font-semibold tracking-[-0.02em] lap:text-[32px] lap:font-medium">{t("picksTitle")}</h3>
        </div>
        <p className="-mt-1.5 text-[15px] text-mute lap:text-[17px]">{t("picksSub", { n: results.length })}</p>
        <div ref={picks} onScroll={onSwipe} className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3.5 pt-2.5 [scrollbar-width:none] min-[860px]:mx-0 min-[860px]:grid min-[860px]:grid-cols-[1fr_1.15fr_1fr] min-[860px]:items-end min-[860px]:gap-[18px] min-[860px]:overflow-visible min-[860px]:px-0 min-[860px]:pb-0 lap:gap-[22px] lap:pt-6">
          {card(best, "best", 0)}
          {sides.map((r, i) => card(r, i ? 1 : 0, i + 1))}
        </div>
        {results.length > 1 && (
          <div role="group" aria-label={t("picksTitle")} className="flex justify-center gap-1 min-[860px]:hidden">
            {results.map((r, i) => (
              <button key={i} type="button" aria-label={t("dot", { i: i + 1, n: results.length })} aria-current={i === dot} onClick={() => goDot(i)}
                className="grid size-11 place-items-center after:size-2.5 after:rounded-full after:bg-sand aria-[current=true]:after:bg-ink" />))}
          </div>)}
        <div className="mt-1 flex justify-center lap:mt-6"><span className="w-full max-w-[440px]"><ButtonLink href={`/plan${q ? `?${q}` : ""}`} full chevron>{t("continue")}</ButtonLink></span></div>
      </div>}
      {none && <div role="status" className="grid justify-items-center gap-3 text-center"><p className="max-w-[48ch] text-[16px] text-mute">{t("noCards")}</p>
        <span className="w-full max-w-[440px]"><ButtonLink href={`/plan${q ? `?${q}` : ""}`} full chevron>{t("continue")}</ButtonLink></span></div>}
    </div>
  );
}

/** A ticket's tap area: not tappable while Kotiya plans new picks or this tap is being planned (one plan per tap, review 2026-12-30). */
function CardButton({ stale, onPoint, className, children }: { stale: boolean; onPoint: () => void; className: string; children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={stale || pending} aria-busy={pending} onMouseEnter={onPoint} onFocus={onPoint} className={className}>
      {children}
    </button>
  );
}
