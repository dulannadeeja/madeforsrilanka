"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useMonths } from "@/i18n/months";
import { useMoney } from "@/lib/pricing/useMoney";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";
import { FEELS, type Feel } from "@/lib/planner";
import { matchTrips, SEASONS, type MatchResult, type MatchThing, type MatchTrip, type Season, type Why } from "@/lib/match";
import { kotiyaSvg, type Pose } from "./kotiya-svg";

type Who = { key: string; title: string; sub: string; say: string };
export type MatchData = { trips: MatchTrip[]; things: Record<string, MatchThing>; info: Record<string, { name: string; nights: number; totalFor2: number; image: string | null }> };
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
  families: { eyes: "open", mouth: "open", prop: "bino", tilt: 5 },
  slow: { eyes: "sleepy", mouth: "smile", tilt: -3 },
  solo: { eyes: "look", mouth: "smile", prop: "hat", tilt: 4 },
  season: { eyes: "happy", mouth: "open", tilt: -4 },
  unsure: { eyes: "look", mouth: "flat", prop: "think", tilt: -8 },
};
const TILES = FEELS.map(([key]) => key);
const SIDE: Record<string, number> = { shorter: 0, also: 1, longer: 2 };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * "Plan your kind of trip" as Kotiya's stage (Dulan, 2026-12-06; mockup kindUI; DESIGN.md "Kotiya's stage").
 * A big Kotiya whose pose and line follow the last pick, the 3 questions (1–2 "what calls you" photos; group and season optional),
 * then 3 trips from the trip match engine (lib/match.ts) on a podium, Best fit in the middle. On phones a small sticky Kotiya bar
 * shows while the big one is out of view. Kotiya's lines (PlanKind.say) are DRAFT until Dulan checks them.
 */
export function PlanKind({ who, data }: { who: Who[]; data: MatchData }) {
  const t = useTranslations("PlanKind"), months = useMonths(), tp = useTranslations("Plan"), formatMoney = useMoney(); // prices in the visitor's currency
  const [k, setK] = useState<string | null>(null), [fs, setFs] = useState<Feel[]>([]), [when, setWhen] = useState<When | null>(null);
  const [last, setLast] = useState<"tile" | "who" | "when" | null>(null), [hops, setHops] = useState(0);
  const w = who.find((x) => x.key === k), season = when && when !== "none" ? when : null;
  const results = useMemo(() => (fs.length || k || season ? matchTrips({ feel: fs, who: k, when: season }, data.trips, data.things) : []), [fs, k, season, data]);
  const name = (f: Feel) => tp(`feel.${f}.name`);

  // After a pick is cleared, Kotiya answers the pick still standing.
  const standing = (f: Feel[], g: string | null, s: When | null) => (f.length ? "tile" : g ? "who" : s ? "when" : null);
  const pick = (f: Feel[], g: string | null, s: When | null, mine: "tile" | "who" | "when", on: boolean) => {
    setFs(f); setK(g); setWhen(s); setLast(on ? mine : standing(f, g, s)); setHops((h) => h + 1);
  };
  // 1 or 2 feelings: a third tap drops the oldest.
  const toggle = (x: Feel) => { const on = !fs.includes(x); pick(on ? [...fs, x].slice(-2) : fs.filter((y) => y !== x), k, when, "tile", on); };

  let say = t("say.none"), key = "none";
  if (last === "tile" && fs.length) {
    if (fs.length === 2) {
      const [a, b] = [...fs].sort((x, y) => TILES.indexOf(x) - TILES.indexOf(y));
      say = t(`say.pair${(TILES.indexOf(a) * 3 + TILES.indexOf(b)) % 3}` as "say.pair0", { A: cap(t(`say.frag.${a}`)), a: t(`say.frag.${a}`), b: t(`say.frag.${b}`) });
    } else say = t(`say.tile.${fs[0]}`);
    key = fs[fs.length - 1];
  } else if (last === "who" && w) { say = w.say; key = w.key; }
  else if (last === "when" && when) { say = t(`say.when.${when}`); key = when === "none" ? "unsure" : "season"; }
  const p = POSE[key] ?? POSE.none, excited = results.length > 0 && p.eyes !== "sleepy" && p.prop !== "shades";
  const pose: Pose = excited ? { ...p, eyes: "wide", mouth: "open" } : p;
  const sub = results.length
    ? <><b className="font-medium text-ink">{t("results", { n: results.length })}</b>{!k || !when ? ` ${t(!k && !when ? "askBoth" : !k ? "askWho" : "askWhen")}` : ""}</>
    : t("pickFirst");

  // Phones: the small Kotiya bar shows while the stage is above the screen and the section is still in view (one Kotiya on screen).
  const stage = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), [bar, setBar] = useState(false);
  useEffect(() => {
    const check = () => { const s = stage.current?.getBoundingClientRect(), b = box.current?.getBoundingClientRect(); setBar(!!s && !!b && s.bottom < 100 && b.bottom > 260); };
    check(); addEventListener("scroll", check, { passive: true }); addEventListener("resize", check);
    return () => { removeEventListener("scroll", check); removeEventListener("resize", check); };
  }, []);
  // One Kotiya on screen (Dulan, 2026-12-07): while the bar shows, the "Talk to us" pill swaps its Kotiya head for a chat icon.
  useEffect(() => { if (!bar) return; document.body.dataset.kbar = ""; return () => { delete document.body.dataset.kbar; }; }, [bar]);

  const why = (y: Why) => t("why", { day: y.day, what: "coast" in y ? t("coast", { nights: y.coast, place: y.place }) : y.add ? t("addOn", { name: y.name }) : y.name });
  const q = [k && `who=${k}`, fs.length && `feel=${fs.join(",")}`, season && `mon=${SEASONS[season][0]}`].filter(Boolean).join("&");
  const step = (pill: number) => (fs.length ? [true, !!k, !!when][pill] : false);
  const current = !fs.length ? 0 : !k ? 1 : !when ? 2 : -1;
  const chip = (on: boolean) => `inline-flex min-h-11 items-center gap-2 rounded-full text-[15px] font-medium ${on ? "bg-ink text-white" : "bg-page shadow-[inset_0_0_0_1px_var(--color-line)]"}`;
  const q3 = (label: string, hint: string) => <h3 className="mb-2.5 flex flex-wrap items-baseline gap-x-2 text-[18px] font-medium tracking-[-0.015em]">{label}<small className="text-[14px] font-normal text-mute">{hint}</small></h3>;
  // Group pictures of Kotiya, drawn by the mockup (public/img/kotiya-<key>.svg). Decorative.
  // eslint-disable-next-line @next/next/no-img-element
  const pic = (x: string) => <img src={`/img/kotiya-${x}.svg`} alt="" className="block size-full" />;
  const best = results.find((r) => r.role === "best") ?? results[0];
  const sides = results.filter((r) => r !== best).sort((a, b) => SIDE[a.role] - SIDE[b.role]);

  const card = (r: MatchResult, pos: "best" | 0 | 1, i: number) => {
    const info = data.info[r.slug], big = pos === "best";
    if (!info) return null;
    return (
      <Link key={r.slug} href={`/trips/${r.slug}`} style={{ animationDelay: `${i * 80}ms` }}
        className={`kt-fade flex flex-col overflow-hidden rounded-[22px] bg-card hover:shadow-[inset_0_0_0_1.5px_var(--color-ink)] ${big ? "col-span-2 shadow-[inset_0_0_0_2px_var(--color-ink)] hover:shadow-[inset_0_0_0_2px_var(--color-ink)] min-[860px]:col-span-1 min-[860px]:col-start-2 min-[860px]:row-start-1" : `shadow-[inset_0_0_0_1px_var(--color-line)] min-[860px]:row-start-1 ${pos === 0 ? "min-[860px]:col-start-1" : "min-[860px]:col-start-3"}`}`}>
        <span className={cx("relative block bg-page", big ? "h-[200px] min-[860px]:h-[280px]" : "h-[120px] min-[860px]:h-[170px]")}>
          {info.image && <Image src={`/img/${info.image}.jpg`} alt="" fill sizes={big ? "(min-width: 860px) 42vw, 100vw" : "(min-width: 860px) 33vw, 50vw"} className="object-cover" />}
          <span className={`absolute rounded-full font-semibold ${big ? "left-3.5 top-3.5 bg-lime px-4 py-1 text-[16px]" : "left-2.5 top-2.5 bg-card px-3 py-0.5 text-[14px] shadow-[inset_0_0_0_1px_var(--color-ink)]"}`}>{t(`role.${r.role}`)}</span>
        </span>
        <span className={`flex flex-1 flex-col ${big ? "gap-3 px-5 pb-5 pt-[18px]" : "gap-2.5 px-3.5 pb-4 pt-3.5"}`}>
          <b className={`font-semibold leading-tight tracking-[-0.015em] ${big ? "text-[26px] min-[860px]:text-[30px]" : "text-[17px] min-[860px]:text-[19px]"}`}>{info.name}
            <small className="mt-0.5 block text-[14px] font-normal tracking-normal text-mute">{t("nights", { nights: info.nights })}</small></b>
          {r.why.map((y) => (
            <span key={y.day + ("coast" in y ? "c" : y.thing)} className={`flex items-start gap-2 leading-snug ${big ? "text-[16px] min-[860px]:text-[17px]" : "text-[14px] min-[860px]:text-[15px]"}`}>
              <span className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-lime"><Icon name="tick" size={12} /></span>{why(y)}
            </span>))}
          {r.only && <small className="text-[14px] font-medium text-clay">{t("onlyIn", { months: r.only.map((m) => months.long(m)).join("–") })}</small>}
          {r.note && <small className="text-[14px] font-medium text-clay">{r.note}</small>}
          <span className="mt-auto border-t border-line pt-2.5 text-[14px] text-mute min-[860px]:text-[15px]">{t("fromLabel")}
            <strong className={`block font-semibold tracking-[-0.02em] text-ink tabular-nums ${big ? "text-[28px] min-[860px]:text-[34px]" : "text-[20px] min-[860px]:text-[22px]"}`}>{formatMoney(info.totalFor2)}</strong>{t("for2")}</span>
        </span>
      </Link>);
  };

  return (
    <div ref={box} className="mt-5 grid gap-3.5 text-left sm:mt-7">
      <div ref={stage} className="grid justify-items-center gap-3.5 rounded-[28px] bg-card px-4 pb-6 pt-5 text-center min-[860px]:grid-cols-[300px_1fr] min-[860px]:items-center min-[860px]:justify-items-stretch min-[860px]:gap-[34px] min-[860px]:px-10 min-[860px]:py-8 min-[860px]:text-left">
        <div className="relative grid aspect-square w-[min(170px,46vw)] place-items-center rounded-full bg-page after:absolute after:inset-x-[25%] after:bottom-[9%] after:h-[6%] after:rounded-full after:bg-line min-[860px]:w-[300px] min-[860px]:justify-self-center">
          <span key={hops} role="img" aria-label={t("kotiya")} className={cx("kt relative z-[1] block size-[88%]", hops > 0 && "kt-hop")} dangerouslySetInnerHTML={{ __html: kotiyaSvg(pose) }} />
        </div>
        <div className="relative w-full rounded-[24px] bg-page px-5 py-[18px] text-left before:absolute before:left-1/2 before:top-[-10px] before:size-5 before:-translate-x-1/2 before:rotate-45 before:bg-page min-[860px]:rounded-[32px] min-[860px]:px-8 min-[860px]:py-7 min-[860px]:before:left-[-10px] min-[860px]:before:top-1/2 min-[860px]:before:-translate-y-1/2 min-[860px]:before:translate-x-0">
          <div aria-live="polite"><p key={say} className="kt-fade text-balance text-[clamp(24px,6.4vw,32px)] font-medium leading-[1.2] tracking-[-0.02em]">{say}</p></div>
          <p className="mt-2.5 text-mute min-[860px]:text-[17px]">{sub}</p>
          <div aria-hidden className="mt-3 flex flex-wrap gap-2">
            {[t("step1"), t("step2"), t("step3")].map((s, i) => (
              <span key={s} className={`rounded-full px-3 py-1 text-[14px] ${current === i ? "bg-ink text-white" : `bg-card shadow-[inset_0_0_0_1px_var(--color-line)] ${step(i) ? "text-ink" : "text-mute"}`}`}>{i + 1} {s}</span>))}
          </div>
        </div>
      </div>

      <div aria-hidden className="sticky top-[92px] z-10 h-0 min-[860px]:hidden">
        <div className={`flex items-center gap-2.5 rounded-[20px] bg-card py-2 pl-2 pr-3 shadow-[0_8px_24px_-12px_rgb(20_20_15/.35),inset_0_0_0_1px_var(--color-line)] transition duration-200 motion-reduce:transition-none ${bar ? "opacity-100" : "pointer-events-none -translate-y-2 opacity-0"}`}>
          <span className="grid size-14 shrink-0 place-items-center rounded-[16px] bg-page [&>svg]:size-[50px]" dangerouslySetInnerHTML={{ __html: kotiyaSvg(pose, true) }} />
          <p className="text-[15px] leading-snug">{say}</p>
        </div>
      </div>

      <div className="grid gap-[18px] rounded-[24px] bg-card p-4 min-[860px]:grid-cols-2 min-[860px]:gap-x-8 min-[860px]:px-6 min-[860px]:py-[22px]">
        <div className="min-[860px]:col-span-2">
          {q3(t("step1"), t("step1Hint"))}
          <div role="group" aria-label={t("step1")} className="grid grid-cols-3 gap-2 min-[860px]:grid-cols-6 min-[860px]:gap-2.5">
            {FEELS.map(([key, image]) => { const on = fs.includes(key); return (
              <button key={key} type="button" aria-pressed={on} aria-label={`${name(key)}: ${t(`dream.${key}`)}`} onClick={() => toggle(key)}
                className={`relative aspect-square overflow-hidden rounded-[16px] bg-[#26261F] text-left text-white transition-transform duration-200 active:scale-[.97] min-[860px]:aspect-[4/5] ${on ? "shadow-[0_0_0_3px_var(--color-ink)]" : ""}`}>
                <Image src={`/img/${image}.jpg`} alt="" fill sizes="(min-width: 860px) 16vw, 33vw" className="object-cover" />
                <span className="absolute inset-0 bg-gradient-to-t from-[rgb(20_20_15/.8)] to-transparent to-[62%]" />
                {on && <span aria-hidden className="absolute right-2 top-2 z-[1] grid size-[26px] place-items-center rounded-full bg-lime text-[14px] font-semibold text-ink">✓</span>}
                <span className="absolute inset-x-2.5 bottom-2 z-[1] grid gap-0.5 min-[860px]:inset-x-3 min-[860px]:bottom-2.5">
                  <b className="text-[14px] font-medium leading-tight min-[860px]:text-[15px]">{name(key)}</b>
                  <small className="hidden text-[14px] leading-tight text-[#E8E8DE] min-[860px]:block">{t(`dream.${key}`)}</small>
                </span>
              </button>); })}
          </div>
        </div>
        <div>
          {q3(t("step2"), t("step2Hint"))}
          <div role="group" aria-label={t("step2")} className="flex flex-wrap gap-2">
            {who.map((x) => { const on = x.key === k; return (
              <button key={x.key} type="button" aria-pressed={on} onClick={() => pick(fs, on ? null : x.key, when, "who", !on)} className={`${chip(on)} py-1 pl-1 pr-3.5`}>
                <span className="block size-9 shrink-0 overflow-hidden rounded-full bg-lime">{pic(x.key)}</span>{x.title}
              </button>); })}
          </div>
        </div>
        <div>
          {q3(t("step3"), t("step3Hint"))}
          <div role="group" aria-label={t("step3")} className="flex flex-wrap gap-2">
            {([...Object.keys(SEASONS), "none"] as When[]).map((x) => { const on = x === when; return (
              <button key={x} type="button" aria-pressed={on} onClick={() => pick(fs, k, on ? null : x, "when", !on)} className={`${chip(on)} px-4`}>{t(`when.${x}`)}</button>); })}
          </div>
        </div>
      </div>

      {best && <>
        <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <h3 className="text-[22px] font-semibold tracking-[-0.02em]">{t("tripsTitle")}</h3>
          <span className="text-[14px] text-mute">{t("tripsNote")}</span>
        </div>
        <div className="grid grid-cols-2 items-end gap-3 min-[860px]:grid-cols-[1fr_1.25fr_1fr] min-[860px]:gap-[18px]">
          {card(best, "best", 0)}
          {sides.map((r, i) => card(r, i ? 1 : 0, i + 1))}
        </div>
        <div className="mt-3 flex justify-center"><span className="w-full max-w-[440px]"><ButtonLink href={`/plan${q ? `?${q}` : ""}`} full chevron>{t("plan")}</ButtonLink></span></div>
      </>}
    </div>
  );
}
