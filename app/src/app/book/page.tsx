import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { bookQuote } from "@/lib/booking/quote";
import { formatMoney, get } from "@/lib/pricing";
import { getCatalog } from "@/lib/data/catalog";
import { BookForm } from "@/components/booking/BookForm";
import { bookingOpen } from "@/lib/booking/open";
import { payHereConfig } from "@/lib/booking/payhere";
import { AskButton } from "@/components/site/AskButton";
import { Icon } from "@/components/ui/Icon";
import { bookingRules } from "@/lib/booking/rules";
import { getRender } from "@/i18n/say-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Book");
  return { title: t("metaTitle"), robots: { index: false } };
}

/** Book (step 6 part 1): what you book, priced on the server, and the form. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams, search = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (v === undefined ? [] : [[k, Array.isArray(v) ? v[0] : v]]))).toString();
  const [Q, { settings }, t, tr] = await Promise.all([bookQuote(search), getCatalog(), getTranslations("Book"), getTranslations("Rules")]), r = await getRender();
  if (!Q) return (
    <div className="mx-auto max-w-[640px] px-4 py-16 text-center">
      <h1 className="text-[40px] font-medium tracking-tight">{t("whatBook")}</h1>
      <p className="mt-2 text-lead text-mute">{t("pickFirst")}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/trips" className="inline-flex min-h-[46px] items-center rounded-full bg-lime px-5 font-medium">{t("readyTrips")}</Link>
        <Link href="/things-to-do" className="inline-flex min-h-[46px] items-center rounded-full px-5 font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">{t("things")}</Link>
        <Link href="/car-hire" className="inline-flex min-h-[46px] items-center rounded-full px-5 font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">{t("carHire")}</Link>
      </div>
    </div>);
  const dep = get(settings, "booking.deposit_percent");
  const rules = bookingRules({ payInFull: Q.payInFull, trip: Q.kind === "trip", own: Q.own, dep }, (k, v) => tr(k, v));
  return (
    <div className="mx-auto grid max-w-[1080px] grid-cols-[minmax(0,1fr)] gap-6 px-4 pb-24 pt-4 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
      <div>
        <Link href={Q.backHref} className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> {t("back")}</Link>
        <p className="mt-2 text-small text-mute">{t("lastStep")}</p>
        <h1 className="text-[clamp(30px,4vw,46px)] font-medium leading-tight tracking-tight">{r(Q.title)}</h1>
        {/* A sent plan's held price, or a price that changed since (decisions.md 2026-12-05; DESIGN.md) */}
        {Q.hold?.kind === "held" && <p className="mt-3 flex gap-2 rounded-[14px] bg-tint p-3 text-[15px]"><Icon name="tick" className="mt-0.5 shrink-0" />{t("held", { date: Q.hold.until.toLocaleDateString("en-GB", { timeZone: "Asia/Colombo", day: "numeric", month: "short" }) })}</p>}
        {Q.hold?.kind === "changed" && <p role="status" className="mt-3 flex gap-2 rounded-[14px] bg-[#FFF1E0] p-3 text-[15px] font-medium">{t("changed", { from: formatMoney(Q.hold.from), to: formatMoney(Q.hold.to) })}</p>}
        {/* mockup payStep: one summary box; every price line folds out */}
        <div className="mt-3 grid gap-1 rounded-[16px] bg-tint p-4 text-[15px] tabular-nums">
          <span>{Q.summary.map(r).join(" · ")}</span>
          {Q.childSeat && <span className="text-mute">{t("childSeats")}</span>}
          <span>{Q.payInFull ? t("total") : t("tripTotal")} <b className="font-semibold">{formatMoney(Q.total)}</b></span>
          {!Q.payInFull && <span>{t.rich("depositNow", { dep, money: formatMoney(Q.dueNow), b: (x) => <b className="font-semibold">{x}</b> })}</span>}
        </div>
        <details className="mt-2 rounded-[16px] bg-card px-4">
          <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">{t("everyLine")} <Icon name="down" size={16} /></summary>
          <dl className="pb-3">
            {Q.lines.map((l, i) => <div key={i} className="flex items-start justify-between gap-3 border-b border-line py-2.5"><dt><span className="block">{r(l.label)}</span><small className="text-small text-mute">{r(l.sub)}</small></dt><dd className="shrink-0 tabular-nums">{formatMoney(l.amount)}</dd></div>)}
            <div className="flex justify-between gap-3 py-2.5 font-semibold"><dt>{t("total")}</dt><dd className="tabular-nums">{formatMoney(Q.total)}</dd></div>
          </dl>
        </details>
      </div>
      <section aria-label={t("yourDetails")} className="rounded-[28px] bg-card p-5 lg:sticky lg:top-24">
        {bookingOpen() ? <BookForm q={Q.query} holdCode={Q.holdCode} total={Q.total} dateLabel={r(Q.dateLabel)} minDate={Q.minDate} date={Q.date} dueNow={Q.dueNow} payInFull={Q.payInFull} rules={rules} card={!!payHereConfig()} />
          : <div className="grid gap-3"><h2 className="text-[24px] font-medium tracking-tight">{t("soonTitle")}</h2><p>{t("soonLine")}</p><AskButton>{t("soonButton")}</AskButton></div>}
      </section>
    </div>
  );
}
