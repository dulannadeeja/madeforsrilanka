"use client";
import { useMemo, useState } from "react";
import type { TripSummary } from "@/lib/data/catalog";
import type { HotelLevel } from "@/lib/pricing";
import { fit, MONTHS_SHORT, type SeasonType } from "@/lib/seasons";
import { ChipGroup } from "@/components/ui/Chip";
import { TripCard } from "./TripCard";

type Group = { name: string; tripSlugs: string[]; isMostLoved: boolean };
type Who = "all" | "couples" | "families" | "slow" | "friends" | "solo";
type Theme = "any" | "wild" | "green" | "faith" | "well";
type Len = "any" | "short" | "week" | "long";
type Sort = "rec" | "price" | "short";

const order = { great: 0, ok: 1, bad: 2 } as const;

export function AllTrips({ trips, groups, seasonTypes, monthNotes }: { trips: TripSummary[]; groups: Group[]; seasonTypes: Record<string, SeasonType>; monthNotes: Record<number, string> }) {
  const [month, setMonth] = useState<number | null>(null);
  const [who, setWho] = useState<Who>("all");
  const [theme, setTheme] = useState<Theme>("any");
  const [len, setLen] = useState<Len>("any");
  const [level, setLevel] = useState<HotelLevel>("Simple");
  const [sort, setSort] = useState<Sort>("rec");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const grouped = month === null && who === "all" && theme === "any" && len === "any" && sort === "rec";
  const bySlug = useMemo(() => Object.fromEntries(trips.map((t) => [t.slug, t])), [trips]);
  const fitOf = (t: TripSummary) => (month === null ? undefined : fit(t.seasonType ? seasonTypes[t.seasonType] : undefined, month));

  const list = useMemo(() => {
    const L = trips.filter((t) => (!t.listOnlyUnderTheme || t.listOnlyUnderTheme === theme)
      && (who === "all" || t.whoFor.includes(who)) && (theme === "any" || t.themes.includes(theme))
      && (len === "any" || (len === "short" ? t.nights <= 5 : len === "week" ? t.nights >= 6 && t.nights <= 9 : t.nights >= 10)));
    const f = (t: TripSummary) => (month === null ? 0 : order[fit(t.seasonType ? seasonTypes[t.seasonType] : undefined, month).fit]);
    return [...L].sort((a, b) => sort === "price" ? a.from[level] - b.from[level] : sort === "short" ? a.nights - b.nights : f(a) - f(b) || Number(b.isPick) - Number(a.isPick));
  }, [trips, who, theme, len, sort, level, month, seasonTypes]);

  const card = (t: TripSummary) => <TripCard key={t.slug} trip={t} level={level} month={month} monthFit={fitOf(t)} monthNote={month !== null ? monthNotes[month] : undefined} />;
  const grid = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div>
      <div className="grid gap-2">
        <span className="text-small font-semibold">When do you travel?</span>
        <div role="group" aria-label="Travel month" className="flex gap-2 overflow-x-auto p-0.5 [scrollbar-width:none]">
          {[null, ...MONTHS_SHORT.map((_, i) => i)].map((m) => (
            <button key={String(m)} type="button" aria-pressed={month === m} onClick={() => setMonth(m)}
              className={`min-h-[44px] shrink-0 rounded-full px-4 text-[15px] font-medium ${month === m ? "bg-ink text-white" : "bg-card shadow-[inset_0_0_0_1px_var(--color-sand)]"}`}>
              {m === null ? "Any month" : MONTHS_SHORT[m]}
            </button>
          ))}
        </div>
      </div>
      <details className="my-3" open={!grouped || undefined}>
        <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center rounded-full px-4 font-semibold shadow-[inset_0_0_0_1.5px_var(--color-ink)] [&::-webkit-details-marker]:hidden">More filters: who, theme, length, hotels</summary>
        <div className="mt-3 grid gap-3">
          <ChipGroup label="Who is it for" value={who} onChange={setWho} options={[{ value: "all", label: "All" }, { value: "couples", label: "Couples" }, { value: "families", label: "Families" }, { value: "slow", label: "Slow & easy" }, { value: "friends", label: "Friends" }, { value: "solo", label: "Solo" }]} />
          <ChipGroup label="Theme" value={theme} onChange={setTheme} options={[{ value: "any", label: "Any theme" }, { value: "wild", label: "Wildlife" }, { value: "green", label: "Jun–Sep trips" }, { value: "faith", label: "Culture & faith" }, { value: "well", label: "Wellness" }]} />
          <ChipGroup label="Length" value={len} onChange={setLen} options={[{ value: "any", label: "Any length" }, { value: "short", label: "3–5 nights" }, { value: "week", label: "6–9 nights" }, { value: "long", label: "10+ nights" }]} />
          <ChipGroup label="Hotels" value={level} onChange={setLevel} options={[{ value: "Simple", label: "Simple" }, { value: "Boutique", label: "Boutique" }, { value: "Luxury", label: "Luxury" }]} />
          <label className="flex items-center gap-2">Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="min-h-[44px] rounded-xl bg-card px-3 shadow-[inset_0_0_0_1px_var(--color-sand)]">
              <option value="rec">Our picks first</option><option value="price">Lowest price</option><option value="short">Shortest first</option>
            </select>
          </label>
        </div>
      </details>
      <p className="mb-2 text-small text-mute tabular-nums" aria-live="polite">{list.length} {list.length === 1 ? "trip" : "trips"}</p>
      {grouped ? groups.map((g) => {
        const T = g.tripSlugs.map((s) => bySlug[s]).filter(Boolean);
        const n = g.isMostLoved ? 5 : 3, open = openGroups[g.name];
        return (
          <section key={g.name} className="mb-6">
            <h2 className="mb-3 mt-6 text-[26px] font-medium tracking-tight">{g.name}</h2>
            <div className={grid}>{(open ? T : T.slice(0, n)).map(card)}</div>
            {T.length > n && !open && <button type="button" onClick={() => setOpenGroups({ ...openGroups, [g.name]: true })} className="mt-3 min-h-[54px] w-full rounded-full text-[17px] font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">See all {T.length} {g.name.replace(/ ·.*/, "").toLowerCase()}</button>}
          </section>
        );
      }) : list.length ? <div className={grid}>{list.map(card)}</div> : <p className="rounded-2xl bg-card p-5">No trip matches. Try another month or length, or plan it with Kotiya.</p>}
    </div>
  );
}
