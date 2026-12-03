import type { Metadata } from "next";
import Link from "next/link";
import { quote } from "@/lib/booking/quote";
import { formatMoney, get } from "@/lib/pricing";
import { getCatalog } from "@/lib/data/catalog";
import { BookForm } from "@/components/booking/BookForm";
import { bookingOpen } from "@/lib/booking/open";
import { payHereConfig } from "@/lib/booking/payhere";
import { AskButton } from "@/components/site/AskButton";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = { title: "Book · MadeForSriLanka", robots: { index: false } };

/** Book (step 6 part 1): what you book, priced on the server, and the form. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams, search = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (v === undefined ? [] : [[k, Array.isArray(v) ? v[0] : v]]))).toString();
  const [Q, { settings }] = await Promise.all([quote(search), getCatalog()]);
  if (!Q) return (
    <div className="mx-auto max-w-[640px] px-4 py-16 text-center">
      <h1 className="text-[40px] font-medium tracking-tight">What would you like to book?</h1>
      <p className="mt-2 text-lead text-mute">Pick a trip, a day trip or a car with a driver-guide first.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/trips" className="inline-flex min-h-[46px] items-center rounded-full bg-lime px-5 font-medium">Ready trips</Link>
        <Link href="/things-to-do" className="inline-flex min-h-[46px] items-center rounded-full px-5 font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">Things to do</Link>
        <Link href="/car-hire" className="inline-flex min-h-[46px] items-center rounded-full px-5 font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">Car hire</Link>
      </div>
    </div>);
  const dep = get(settings, "booking.deposit_percent");
  const rules = Q.payInFull
    ? ["Paid in full now.", "Free cancellation until 24 hours before.", "We confirm within 24 hours on WhatsApp."]
    : [`${dep}% deposit now; the rest when you arrive.`, "Full refund if you cancel 30 or more days before, minus payment fees.", "15–29 days before: half the deposit is kept. Under 15 days, or not showing up: the deposit is kept.",
      "Move your dates once, free: until 30 days before, to a date within 12 months (price differences apply).", ...(Q.kind === "trip" && !Q.own ? ["We confirm every hotel within 24 hours. If one is full: one of the same level, or a full refund."] : []),
      ...(Q.own ? ["You book your hotels. Add them in My booking up to 14 days before you arrive."] : []), "Travel insurance is needed for every guest."];
  return (
    <div className="mx-auto grid max-w-[1080px] grid-cols-[minmax(0,1fr)] gap-6 px-4 pb-24 pt-4 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
      <div>
        <Link href={Q.backHref} className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> Back</Link>
        <p className="mt-2 text-small text-mute">Last step · Book</p>
        <h1 className="text-[clamp(30px,4vw,46px)] font-medium leading-tight tracking-tight">{Q.title}</h1>
        {/* mockup payStep: one summary box; every price line folds out */}
        <div className="mt-3 grid gap-1 rounded-[16px] bg-tint p-4 text-[15px] tabular-nums">
          <span>{Q.summary.join(" · ")}</span>
          {Q.childSeat && <span className="text-mute">Child seats for ages 7 and under: included, free</span>}
          <span>{Q.payInFull ? "Total" : "Trip total"} <b className="font-semibold">{formatMoney(Q.total)}</b></span>
          {!Q.payInFull && <span>Deposit now ({dep}%) <b className="font-semibold">{formatMoney(Q.dueNow)}</b> · rest on arrival</span>}
        </div>
        <details className="mt-2 rounded-[16px] bg-card px-4">
          <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">See every price line <Icon name="down" size={16} /></summary>
          <dl className="pb-3">
            {Q.lines.map((l) => <div key={l.label} className="flex items-start justify-between gap-3 border-b border-line py-2.5"><dt><span className="block">{l.label}</span><small className="text-small text-mute">{l.sub}</small></dt><dd className="shrink-0 tabular-nums">{formatMoney(l.amount)}</dd></div>)}
            <div className="flex justify-between gap-3 py-2.5 font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatMoney(Q.total)}</dd></div>
          </dl>
        </details>
      </div>
      <section aria-label="Your details" className="rounded-[28px] bg-card p-5 lg:sticky lg:top-24">
        {bookingOpen() ? <BookForm q={Q.query} dateLabel={Q.dateLabel} minDate={Q.minDate} date={Q.date} dueNow={Q.dueNow} payInFull={Q.payInFull} rules={rules} card={!!payHereConfig()} />
          : <div className="grid gap-3"><h2 className="text-[24px] font-medium tracking-tight">Online booking opens soon</h2><p>Talk to us and we book this for you, at this price.</p><AskButton>Talk to us on WhatsApp</AskButton></div>}
      </section>
    </div>
  );
}
