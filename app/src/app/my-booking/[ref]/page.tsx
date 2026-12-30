import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getRender } from "@/i18n/say-server";
import type { Text } from "@/i18n/phrase";
import { asc } from "drizzle-orm";
import * as t from "@/db/schema";
import { getDb } from "@/lib/data/db";
import { bookingFor } from "@/lib/booking/read";
import { formatMoney } from "@/lib/pricing";
import { OwnHotelsForm, OpenBookingForm, type OwnRow } from "@/components/booking/MyBookingForms";
import { Icon } from "@/components/ui/Icon";
import bank from "@/content/bank.json";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("MyBooking");
  return { title: t("metaTitle"), robots: { index: false } };
}
export const dynamic = "force-dynamic";

const fmtDate = (d: string | null) => (d ? new Date(d + "T00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "");
const STATUS = ["pending_payment", "deposit_paid", "paid", "cancelled"] as const;

/** One booking, opened with its secret link (step 6 part 1). Shows what was booked, what to pay and how, and the own-hotels form. */
export default async function Page({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string; new?: string; saved?: string; paid?: string; cancelled?: string }> }) {
  const [{ ref }, sp, tb] = await Promise.all([params, searchParams, getTranslations("MyBooking")]);
  const tm = await getTranslations("MyBooking.View"), tg = await getTranslations("Book.Guest");
  const got = await bookingFor(ref, sp.t);
  if (!got) return (
    <div className="mx-auto max-w-[560px] px-4 pb-24 pt-8">
      <h1 className="text-[clamp(34px,4.6vw,52px)] font-medium tracking-tight">{tb("title")}</h1>
      <p className="mt-2 text-lead text-mute">{tm("notOpen")}</p>
      <div className="mt-6 rounded-[24px] bg-card p-5"><OpenBookingForm /></div>
    </div>);
  const { b, g, pays, own, reqs } = got, plan = b.plan as { title?: Text; summary?: Text[] }, lines = b.priceLines as { label: Text; sub: Text; amount: number }[], r = await getRender();
  const due = pays.find((p) => p.status === "pending"), paid = pays.filter((p) => p.status === "paid").reduce((a, p) => a + p.amountUsd, 0);
  const db = await getDb(), places = await db.select().from(t.places).orderBy(asc(t.places.name));
  const name = (id: string) => places.find((p) => p.id === id)?.name ?? id;
  const towns: [string, string][] = places.filter((p) => p.lat != null && !p.parentId).map((p) => [p.id, p.name]);
  const deadline = b.arrivalDate ? new Date(new Date(b.arrivalDate + "T00:00").getTime() - 14 * 864e5).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : tm("deadlineFallback");
  const rows: OwnRow[] = own.sort((x, y) => x.id - y.id).map((r) => ({ id: r.id, stop: name(r.stopPlaceId), nights: r.nights, hotel: r.hotelName, town: r.town,
    status: !r.town ? null : r.distanceKm == null ? tm("willCheck") : r.extraUsd ? tm("extra", { km: r.distanceKm, stop: name(r.stopPlaceId), money: formatMoney(r.extraUsd) }) : tm("within", { stop: name(r.stopPlaceId) }) }));
  return (
    <div className="mx-auto grid max-w-[880px] gap-5 px-4 pb-24 pt-6">
      {sp.new && <div className="flex gap-3 rounded-[24px] bg-lime p-5"><Icon name="tick" size={28} className="shrink-0" /><div><h1 className="text-[clamp(28px,4vw,40px)] font-medium leading-tight tracking-tight">{tm("booked", { ref: b.ref })}</h1>
        <p className="mt-1">{tm("keep")}</p></div></div>}
      {!sp.new && <h1 className="text-[clamp(34px,4.6vw,52px)] font-medium tracking-tight">{tb("title")}</h1>}
      {sp.saved && <p role="status" className="rounded-[14px] bg-tint p-3 font-medium">{tm("saved")}</p>}
      <section className="rounded-[24px] bg-card p-5">
        <p className="text-small font-semibold text-mute">{tm("bookingLine", { ref: b.ref, status: (STATUS as readonly string[]).includes(b.status) ? tm(`status.${b.status as (typeof STATUS)[number]}`) : "" })}</p>
        <h2 className="mt-1 text-[26px] font-medium tracking-tight">{plan.title ? r(plan.title) : null}</h2>
        <p className="mt-1">{fmtDate(b.arrivalDate)} · {g.name}</p>
        {plan.summary && <ul className="mt-2 grid gap-1 text-mute">{plan.summary.map((s, i) => <li key={i}>{r(s)}</li>)}</ul>}
        <dl className="mt-3">{lines.map((l, i) => <div key={i} className="flex justify-between gap-3 border-b border-line py-2"><dt>{r(l.label)}</dt><dd className="tabular-nums">{formatMoney(l.amount)}</dd></div>)}
          <div className="flex justify-between gap-3 py-2 font-semibold"><dt>{tm("total")}</dt><dd className="tabular-nums">{formatMoney(b.totalUsd)}</dd></div></dl>
        {b.driverGuideWish && <p className="text-small text-mute">{tg("wish", { wish: b.driverGuideWish })}</p>}
        {reqs.map((q) => <p key={q.id} className="mt-2 whitespace-pre-line rounded-[14px] bg-tint p-3">{tg("yourRequest", { text: q.text })}</p>)}
        {b.kind === "trip" && b.tripSlug && b.arrivalDate && b.status !== "cancelled" && <Link href={`/my-booking/${b.ref}/trip?t=${encodeURIComponent(sp.t!)}`}
          className="mt-3 inline-flex min-h-[54px] items-center gap-2 rounded-full bg-ink px-6 text-[17px] font-medium text-white">{tm("dayByDay")} <Icon name="chev" size={16} /></Link>}
      </section>
      {due && due.method === "payhere" && <section className="grid gap-2 rounded-[24px] bg-card p-5">
        {sp.paid ? <><h2 className="text-[24px] font-medium tracking-tight">{tm("confirming")}</h2>
          <p>{tm("confirmingLine", { ref: b.ref })}</p></>
          : <><h2 className="text-[24px] font-medium tracking-tight">{sp.cancelled ? tm("cancelled") : tm("payCard", { money: formatMoney(due.amountUsd) })}</h2>
            <p>{sp.cancelled ? tm("cancelledLine") : tm("secure")}</p>
            <Link href={`/pay/${b.ref}?t=${sp.t}`} className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-lime px-6 text-[17px] font-medium">{tm("payCard", { money: formatMoney(due.amountUsd) })}</Link></>}
      </section>}
      {!due && pays.some((p) => p.status === "paid") && <p role="status" className="flex gap-2 rounded-[16px] bg-lime p-4 font-medium"><Icon name="tick" className="mt-0.5 shrink-0" />{tm("paid", { money: formatMoney(paid), rest: b.status === "deposit_paid" ? "yes" : "no", restMoney: formatMoney(b.totalUsd - paid) })}</p>}
      {due && due.method === "bank_transfer" && <section className="rounded-[24px] bg-card p-5">
        <h2 className="text-[24px] font-medium tracking-tight">{tm("bankTitle", { money: formatMoney(due.amountUsd) })}</h2>
        <p className="mt-1">{tm.rich("bankLine", { ref: b.ref, b: (x) => <b>{x}</b> })}</p>
        <dl className="mt-3 grid gap-1">{bank.rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-line py-2"><dt className="text-mute">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
          <div className="flex justify-between gap-3 py-2"><dt className="text-mute">{tm("reference")}</dt><dd className="font-semibold">{b.ref}</dd></div></dl>
        {bank.sample && <p className="mt-2 text-small text-mute">{bank.note}</p>}
        <p className="mt-2 text-small text-mute">{tm("bankFee")}</p>
      </section>}
      {b.ownHotels && rows.length > 0 && <section className="rounded-[24px] bg-card p-5"><h2 className="mb-2 text-[24px] font-medium tracking-tight">{tm("yourHotels")}</h2>
        <OwnHotelsForm refCode={b.ref} token={sp.t!} rows={rows} towns={towns} deadline={deadline} /></section>}
      <p className="text-mute">{tm.rich("questions", { ref: b.ref, safety: (x) => <Link href="/safety" className="tap underline">{x}</Link> })}</p>
    </div>
  );
}
