import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { bookingFor } from "@/lib/booking/read";
import { formatMoney } from "@/lib/pricing";
import { OwnHotelsForm, OpenBookingForm, type OwnRow } from "@/components/booking/MyBookingForms";
import { Icon } from "@/components/ui/Icon";
import bank from "@/content/bank.json";

export const metadata: Metadata = { title: "My booking · MadeForSriLanka", robots: { index: false } };
export const dynamic = "force-dynamic";

const fmtDate = (d: string | null) => (d ? new Date(d + "T00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "");
const STATUS: Record<string, string> = { pending_payment: "Waiting for your payment", deposit_paid: "Booked · deposit paid", paid: "Booked · paid in full", cancelled: "Cancelled" };

/** One booking, opened with its secret link (step 6 part 1). Shows what was booked, what to pay and how, and the own-hotels form. */
export default async function Page({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string; new?: string; saved?: string; paid?: string; cancelled?: string }> }) {
  const [{ ref }, sp] = await Promise.all([params, searchParams]);
  const got = await bookingFor(ref, sp.t);
  if (!got) return (
    <div className="mx-auto max-w-[560px] px-4 pb-24 pt-8">
      <h1 className="text-[clamp(34px,4.6vw,52px)] font-medium tracking-tight">My booking</h1>
      <p className="mt-2 text-lead text-mute">This link doesn&apos;t open a booking. Open it with your code instead.</p>
      <div className="mt-6 rounded-[24px] bg-card p-5"><OpenBookingForm /></div>
    </div>);
  const { b, g, pays, own } = got, plan = b.plan as { title?: string; summary?: string[] }, lines = b.priceLines as { label: string; sub: string; amount: number }[];
  const due = pays.find((p) => p.status === "pending");
  const db = await getDb(), places = await db.select().from(t.places).orderBy(asc(t.places.name));
  const name = (id: string) => places.find((p) => p.id === id)?.name ?? id;
  const towns: [string, string][] = places.filter((p) => p.lat != null && !p.parentId).map((p) => [p.id, p.name]);
  const deadline = b.arrivalDate ? new Date(new Date(b.arrivalDate + "T00:00").getTime() - 14 * 864e5).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : "14 days before you arrive";
  const rows: OwnRow[] = own.sort((x, y) => x.id - y.id).map((r) => ({ id: r.id, stop: name(r.stopPlaceId), nights: r.nights, hotel: r.hotelName, town: r.town,
    status: !r.town ? null : r.distanceKm == null ? "We'll check this hotel." : r.extraUsd ? `About ${r.distanceKm} km from ${name(r.stopPlaceId)}: about +${formatMoney(r.extraUsd)} of driving. We'll confirm before you pay.` : `✓ Within the free distance of ${name(r.stopPlaceId)} · no change` }));
  return (
    <div className="mx-auto grid max-w-[880px] gap-5 px-4 pb-24 pt-6">
      {sp.new && <div className="flex gap-3 rounded-[24px] bg-lime p-5"><Icon name="tick" size={28} className="shrink-0" /><div><h1 className="text-[clamp(28px,4vw,40px)] font-medium leading-tight tracking-tight">Booked! Your code is {b.ref}</h1>
        <p className="mt-1">Keep this page: it is your booking. Save the link, or open it later with your code and your WhatsApp number or email. Your crew messages you on WhatsApp within 24 hours.</p></div></div>}
      {!sp.new && <h1 className="text-[clamp(34px,4.6vw,52px)] font-medium tracking-tight">My booking</h1>}
      {sp.saved && <p role="status" className="rounded-[14px] bg-tint p-3 font-medium">Your hotels are saved. Your crew confirms each one on WhatsApp.</p>}
      <section className="rounded-[24px] bg-card p-5">
        <p className="text-small font-semibold text-mute">Booking {b.ref} · {STATUS[b.status]}</p>
        <h2 className="mt-1 text-[26px] font-medium tracking-tight">{plan.title}</h2>
        <p className="mt-1">{fmtDate(b.arrivalDate)} · {g.name}</p>
        {plan.summary && <ul className="mt-2 grid gap-1 text-mute">{plan.summary.map((s) => <li key={s}>{s}</li>)}</ul>}
        <dl className="mt-3">{lines.map((l) => <div key={l.label} className="flex justify-between gap-3 border-b border-line py-2"><dt>{l.label}</dt><dd className="tabular-nums">{formatMoney(l.amount)}</dd></div>)}
          <div className="flex justify-between gap-3 py-2 font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatMoney(b.totalUsd)}</dd></div></dl>
        {b.driverGuideWish && <p className="text-small text-mute">Driver-guide wish: {b.driverGuideWish} · we confirm within 24 hours.</p>}
        {b.kind === "trip" && b.arrivalDate && b.status !== "cancelled" && <Link href={`/my-booking/${b.ref}/trip?t=${encodeURIComponent(sp.t!)}`}
          className="mt-3 inline-flex min-h-[54px] items-center gap-2 rounded-full bg-ink px-6 text-[17px] font-medium text-white">Your trip, day by day <Icon name="chev" size={16} /></Link>}
      </section>
      {due && due.method === "payhere" && <section className="grid gap-2 rounded-[24px] bg-card p-5">
        {sp.paid ? <><h2 className="text-[24px] font-medium tracking-tight">We&apos;re confirming your card payment</h2>
          <p>PayHere tells us when it is done, usually within a minute. Open this page again soon. If you were charged and it still shows here after an hour, talk to us with your code {b.ref}.</p></>
          : <><h2 className="text-[24px] font-medium tracking-tight">{sp.cancelled ? "The card payment was cancelled" : `Pay ${formatMoney(due.amountUsd)} by card`}</h2>
            <p>{sp.cancelled ? "Nothing was charged. You can try again." : "On PayHere's secure page. We never see your card number."}</p>
            <Link href={`/pay/${b.ref}?t=${sp.t}`} className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-lime px-6 text-[17px] font-medium">Pay {formatMoney(due.amountUsd)} by card</Link></>}
      </section>}
      {!due && pays.some((p) => p.status === "paid") && <p role="status" className="flex gap-2 rounded-[16px] bg-lime p-4 font-medium"><Icon name="tick" className="mt-0.5 shrink-0" />Paid: {formatMoney(pays.filter((p) => p.status === "paid").reduce((a, p) => a + p.amountUsd, 0))}. Thank you!{b.status === "deposit_paid" ? ` The rest, ${formatMoney(b.totalUsd - pays.filter((p) => p.status === "paid").reduce((a, p) => a + p.amountUsd, 0))}, when you arrive.` : ""}</p>}
      {due && due.method === "bank_transfer" && <section className="rounded-[24px] bg-card p-5">
        <h2 className="text-[24px] font-medium tracking-tight">Pay {formatMoney(due.amountUsd)} by bank transfer</h2>
        <p className="mt-1">Write <b>{b.ref}</b> as the payment reference. We confirm on WhatsApp when it arrives (1–3 working days).</p>
        <dl className="mt-3 grid gap-1">{bank.rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-line py-2"><dt className="text-mute">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
          <div className="flex justify-between gap-3 py-2"><dt className="text-mute">Reference</dt><dd className="font-semibold">{b.ref}</dd></div></dl>
        {bank.sample && <p className="mt-2 text-small text-mute">{bank.note}</p>}
        <p className="mt-2 text-small text-mute">Charged in US dollars. Your bank may add its own fee.</p>
      </section>}
      {b.ownHotels && rows.length > 0 && <section className="rounded-[24px] bg-card p-5"><h2 className="mb-2 text-[24px] font-medium tracking-tight">Your hotels</h2>
        <OwnHotelsForm refCode={b.ref} token={sp.t!} rows={rows} towns={towns} deadline={deadline} /></section>}
      <p className="text-mute">Questions? <Link href="/safety" className="tap underline">Safety and what if</Link> · Use &ldquo;Talk to us&rdquo; and give your code {b.ref}.</p>
    </div>
  );
}
