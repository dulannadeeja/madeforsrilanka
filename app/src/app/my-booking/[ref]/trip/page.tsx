import type { Metadata } from "next";
import Link from "next/link";
import { bookingFor } from "@/lib/booking/read";
import { lkDate } from "@/lib/booking/quote";
import { getTripDetail } from "@/lib/data/trip";
import { planFromQuery } from "@/lib/trips/plan";
import { bookedDays, tripMoment, type TripDayLine } from "@/lib/trips/in-trip";
import { AskButton } from "@/components/site/AskButton";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = { title: "Your trip · MadeForSriLanka", robots: { index: false } };
export const dynamic = "force-dynamic";

const H = "text-[clamp(34px,4.6vw,52px)] font-medium leading-[1.04] tracking-[-0.03em]";
const fmt = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
const dateOf = (arrival: string, day: number) => new Date(Date.parse(arrival + "T00:00:00Z") + (day - 1) * 86400_000).toISOString().slice(0, 10);

/**
 * The guest's trip page (decisions.md 2026-12-03, first version): before the trip, the days to go; during it, today and all days.
 * Opened from My booking with the same secret link. No "Visited" ticks, place counter or driver name yet: those come with the driver app.
 */
export default async function Page({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ ref }, sp] = await Promise.all([params, searchParams]);
  const got = await bookingFor(ref, sp.t);
  const back = <Link href={sp.t ? `/my-booking/${ref}?t=${encodeURIComponent(sp.t)}` : "/my-booking"} className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> My booking</Link>;
  const t = got?.b.kind === "trip" && got.b.tripSlug && got.b.arrivalDate && got.b.status !== "cancelled" ? await getTripDetail(got.b.tripSlug) : null;
  if (!got || !t || "redirect" in t) return (
    <div className="mx-auto max-w-[560px] px-4 pb-24 pt-4">{back}
      <h1 className={`mt-2 ${H}`}>Your trip</h1>
      <p className="mt-2 text-lead text-mute">{got ? "This page is for round-trip bookings. Your booking details are on My booking." : "This link doesn't open a booking. Open it from My booking with your code."}</p>
    </div>);
  const { b } = got, arrival = b.arrivalDate!, query = (b.plan as { query?: string }).query ?? "";
  const days = bookedDays(t, planFromQuery(t, query)), now = tripMoment(arrival, lkDate(), days), today = now.today;
  return (
    <div className="mx-auto grid max-w-[880px] gap-5 px-4 pb-24 pt-4">
      <div>{back}
        <p className="mt-2 text-small font-semibold text-mute">{t.name} · {b.ref}</p>
        {now.when === "before" && <><h1 className={`mt-1 ${H}`}>Your trip starts in {now.inDays} {now.inDays === 1 ? "day" : "days"}</h1>
          <p className="mt-2 text-lead">Day 1 is {fmt(arrival)}. Your driver-guide meets you at the airport.</p></>}
        {now.when === "during" && today && <><p className="mt-1 text-mute">Day {now.day} of {now.total} · {today.place}</p>
          <h1 className={`mt-1 ${H}`}>Today: {today.title}</h1></>}
        {now.when === "after" && <><h1 className={`mt-1 ${H}`}>Your trip has ended</h1>
          <p className="mt-2 text-lead">Thank you for travelling with us. We hope to see you again.</p></>}
      </div>

      {now.when === "during" && today && <section aria-label="Today" className="grid gap-3 rounded-[24px] bg-card p-5">
        <p className="flex items-center gap-2"><Icon name="pin" size={18} /><b className="font-semibold">{today.place}</b><span className="rounded-full bg-tint px-2.5 py-0.5 text-small">{today.effort}</span></p>
        {today.things.length > 0 ? <ul className="grid gap-1.5">{today.things.map((x) => <li key={x} className="flex gap-2"><Icon name="tick" className="mt-0.5 shrink-0" />{x}</li>)}</ul>
          : <p className="text-mute">Free time. Your driver-guide plans it with you.</p>}
        {today.last > today.first && <p className="text-small text-mute">You stay here {today.last - today.first + 1} nights ({today.label}).</p>}
      </section>}

      {now.when !== "after" && <>
        <section className="flex items-center gap-3 rounded-[24px] bg-card p-5">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-tint text-small text-mute">Photo</span>
          <span><b className="block font-semibold">Your driver-guide</b><span className="text-mute">We send you their name and photo before you arrive.</span></span>
        </section>
        <div className="grid gap-3 sm:grid-cols-2">
          <AskButton variant="ink">Change my plan</AskButton>
          <Link href="/safety" className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full px-6 text-[17px] font-medium text-[#B42318] shadow-[inset_0_0_0_2px_#B42318]">Help and what if</Link>
        </div>
        <p className="-mt-2 text-small text-mute">To change your plan, message us on WhatsApp with your code {b.ref}. During your trip we answer 24/7.</p>
      </>}

      <section aria-label="All days">
        <h2 className="text-[26px] font-medium tracking-tight">{now.when === "during" ? "All days" : "Your days"}</h2>
        <ol className="mt-3 rounded-[24px] bg-card px-5 py-1">{days.map((d) => <DayLine key={d.label + d.title} d={d} date={dateOf(arrival, d.first)} now={now.when === "during" && d === today} done={now.when === "after" || (now.when === "during" && d.last < now.day)} />)}</ol>
        <p className="mt-2 text-small text-mute">Sample day plan. We fit it around you.</p>
      </section>
    </div>
  );
}

function DayLine({ d, date, now, done }: { d: TripDayLine; date: string; now: boolean; done: boolean }) {
  const things = d.things.filter((x) => x.toLowerCase() !== d.title.toLowerCase());
  return (
    <li aria-current={now ? "date" : undefined} className={`grid grid-cols-[30px_1fr] items-start gap-2.5 border-b border-line py-4 last:border-0 ${done ? "text-mute" : ""}`}>
      <span className={`mt-1.5 size-3 justify-self-center rounded-full ${now ? "bg-lime shadow-[0_0_0_3px_var(--color-ink)]" : done ? "bg-sand" : "bg-ink"}`} />
      <span className="grid gap-0.5">
        <b className="text-[17px] font-semibold">{d.label} · {d.place}{now && <span className="ml-2 rounded-full bg-lime px-2 py-0.5 text-small text-ink">Today</span>}</b>
        <span>{d.title}</span>
        <small className="text-small text-mute">{new Date(date + "T00:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" })}{things.length ? " · " + things.join(", ") : ""}</small>
      </span>
    </li>
  );
}
