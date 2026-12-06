"use client";
import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { useMoney } from "@/lib/pricing/useMoney";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { FEELS, type Feel } from "@/lib/planner";
import { matchTrips, SEASONS, type MatchThing, type MatchTrip, type Season, type Why } from "@/lib/match";

type Who = { key: string; title: string; sub: string; say: string };
export type MatchData = { trips: MatchTrip[]; things: Record<string, MatchThing>; info: Record<string, { name: string; nights: number; totalFor2: number }> };

/**
 * "Plan your kind of trip" (Dulan, 2026-12-04; mockup kindUI). Feel first (2026-12-05): step 1 taps 1 or 2 big "what calls you" photos
 * (a dream line over the plain name); step 2 the group and step 3 the season, both optional (tap again to clear).
 * As soon as anything is tapped, the trip match engine (lib/match.ts, decisions.md 2026-12-05) shows 3 trips, each with 2 "why it fits" lines.
 * One button opens /plan with the answers filled in.
 */
export function PlanKind({ who, data }: { who: Who[]; data: MatchData }) {
  const t = useTranslations("PlanKind"), fmt = useFormatter(), tp = useTranslations("Plan"), formatMoney = useMoney(); // prices in the visitor's currency
  const [k, setK] = useState<string | null>(null), [fs, setFs] = useState<Feel[]>([]), [when, setWhen] = useState<Season | "none" | null>(null);
  const w = who.find((x) => x.key === k), season = when && when !== "none" ? when : null;
  const results = useMemo(() => (fs.length || k || season ? matchTrips({ feel: fs, who: k, when: season }, data.trips, data.things) : []), [fs, k, season, data]);
  const name = (f: Feel) => tp(`feel.${f}.name`);
  const say = fs.length ? t("sayTiles", { tiles: fs.length > 1 ? t("and", { a: name(fs[0]), b: name(fs[1]) }) : name(fs[0]) })
    : w ? w.say : season ? t("sayWhen", { season: t(`when.${season}`) }) : t("empty");
  const why = (y: Why) => t("why", { day: y.day, what: "coast" in y ? t("coast", { nights: y.coast, place: y.place }) : y.add ? t("addOn", { name: y.name }) : y.name });
  // 1 or 2 feelings: a third tap drops the oldest.
  const toggle = (x: Feel) => setFs((s) => (s.includes(x) ? s.filter((y) => y !== x) : [...s, x].slice(-2)));
  const q = [k && `who=${k}`, fs.length && `feel=${fs.join(",")}`, season && `mon=${SEASONS[season][0]}`].filter(Boolean).join("&");
  const step = (n: number, label: string, hint: string) => (
    <h3 className="flex flex-wrap items-baseline gap-x-2 text-[18px] font-medium tracking-[-0.015em] sm:text-[20px]">
      <span className="grid size-7 shrink-0 place-items-center self-center rounded-full bg-ink text-[14px] text-white">{n}</span>{label}
      <small className="text-[14px] font-normal text-mute">{hint}</small>
    </h3>
  );
  const chip = (on: boolean) => `inline-flex min-h-12 items-center gap-2 rounded-full text-[15px] font-medium sm:text-[16px] ${on ? "bg-[color-mix(in_srgb,var(--color-lime)_22%,#fff)] shadow-[inset_0_0_0_2px_var(--color-ink)]" : "bg-card shadow-[inset_0_0_0_1.5px_var(--color-line)]"}`;
  // Group pictures of Kotiya, drawn by the mockup (public/img/kotiya-<key>.svg). Decorative.
  // eslint-disable-next-line @next/next/no-img-element
  const pic = (key: string, cls: string) => <img src={`/img/kotiya-${key}.svg`} alt="" className={cls} />;
  return (
    <div className="mt-5 grid gap-5 text-left sm:mt-7 sm:gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
      <div className="grid gap-5 sm:gap-6">
        <div className="grid gap-2.5">
          {step(1, t("step1"), t("step1Hint"))}
          <div role="group" aria-label={t("step1")} className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5">
            {FEELS.map(([key, image]) => { const on = fs.includes(key); return (
              <button key={key} type="button" aria-pressed={on} onClick={() => toggle(key)}
                className={`relative aspect-square overflow-hidden rounded-[16px] bg-[#26261F] text-left text-white sm:aspect-[4/5] sm:rounded-[18px] ${on ? "shadow-[0_0_0_3px_var(--color-lime)]" : ""}`}>
                <Image src={`/img/${image}.jpg`} alt="" fill sizes="(min-width: 1024px) 20vw, (min-width: 600px) 33vw, 50vw" className="object-cover" />
                <span className="absolute inset-x-0 bottom-0 top-[30%] bg-gradient-to-b from-transparent to-[rgba(20,20,15,.85)]" />
                {on && <span aria-hidden className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-lime text-[14px] font-semibold text-ink sm:right-2 sm:top-2 sm:size-7">✓</span>}
                <span className="absolute bottom-[9px] left-2.5 right-2 z-[1] grid gap-0.5 sm:bottom-3 sm:left-3.5 sm:right-3 sm:gap-1">
                  <b className="text-[17px] font-medium leading-[1.15] tracking-[-0.015em] sm:text-[21px]">{t(`dream.${key}`)}</b>
                  <small className="text-[14px] leading-tight text-[#E8E8DE]">{name(key)}</small>
                </span>
              </button>); })}
          </div>
        </div>
        <div className="grid gap-2.5">
          {step(2, t("step2"), t("step2Hint"))}
          <div role="group" aria-label={t("step2")} className="flex flex-wrap gap-1.5 sm:gap-2">
            {who.map((x) => (
              <button key={x.key} type="button" aria-pressed={x.key === k} onClick={() => setK(x.key === k ? null : x.key)} className={`${chip(x.key === k)} py-1 pl-1 pr-3.5 sm:pr-4`}>
                <span className="block size-10 shrink-0 overflow-hidden rounded-full bg-lime">{pic(x.key, "block size-full")}</span>{x.title}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-2.5">
          {step(3, t("step3"), t("step3Hint"))}
          <div role="group" aria-label={t("step3")} className="flex flex-wrap gap-1.5 sm:gap-2">
            {([...Object.keys(SEASONS), "none"] as (Season | "none")[]).map((x) => (
              <button key={x} type="button" aria-pressed={x === when} onClick={() => setWhen(x === when ? null : x)} className={`${chip(x === when)} px-4`}>{t(`when.${x}`)}</button>
            ))}
          </div>
        </div>
      </div>
      <div aria-live="polite" className="grid gap-3 rounded-[22px] bg-card p-3.5 sm:gap-4 sm:rounded-[28px] sm:p-5 lg:sticky lg:top-24">
        <div className="flex items-end gap-2.5 sm:gap-3">
          <span className="w-[72px] shrink-0 rounded-[14px] bg-lime p-[3px] sm:w-[96px] sm:rounded-[18px] sm:p-1">{pic(w?.key ?? "solo", "block h-auto w-full")}</span>
          <p key={say} className="flex-1 rounded-[20px_20px_20px_6px] bg-page px-3.5 py-3 text-[15px] leading-normal sm:text-[16px]">{say}</p>
        </div>
        {results.length > 0 && <div className="grid gap-2">{results.map((r) => { const p = data.info[r.slug]; return p && (
          <Link key={r.slug} href={`/trips/${r.slug}`} className="grid gap-1.5 rounded-[18px] bg-page px-4 py-3.5 hover:shadow-[inset_0_0_0_1.5px_var(--color-ink)]">
            <span className={`justify-self-start text-[14px] font-medium ${r.role === "best" ? "rounded-full bg-lime px-2.5 py-0.5 text-ink" : "text-forest"}`}>{t(`role.${r.role}`)}</span>
            <b className="text-[18px] font-medium leading-tight tracking-[-0.015em]">{t("trip", { name: p.name, nights: p.nights })}</b>
            {r.why.map((y) => <span key={y.day + ("coast" in y ? "c" : y.thing)} className="flex items-start gap-1.5 text-[15px] leading-snug"><Icon name="tick" size={16} className="mt-0.5 shrink-0 text-forest" />{why(y)}</span>)}
            {r.only && <small className="text-[14px] font-medium text-ink">{t("onlyIn", { months: r.only.map((m) => fmt.dateTime(new Date(2026, m, 1), { month: "long" })).join("–") })}</small>}
            {r.note && <small className="text-[14px] text-mute">{r.note}</small>}
            <span className="text-[14.5px] text-mute tabular-nums">{t("from", { price: formatMoney(p.totalFor2) })}</span>
          </Link>); })}</div>}
        <ButtonLink href={`/plan${q ? `?${q}` : ""}`} full chevron>{t("plan")}</ButtonLink>
      </div>
    </div>
  );
}
