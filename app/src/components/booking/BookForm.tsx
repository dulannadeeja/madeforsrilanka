"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useActionState, useState, useSyncExternalStore } from "react";
import { createBooking, type FormState } from "@/lib/booking/actions";
import { formatMoney } from "@/lib/pricing";
import { GUIDE_WISH_KEY } from "@/components/crew/FleetCards";
import { Icon } from "@/components/ui/Icon";
import { keep } from "@/components/ui/keep";
import { ChargedInUsd } from "./ChargedInUsd";

export const noSub = () => () => {};
export { keep };
export const readWish = () => { try { return localStorage.getItem(GUIDE_WISH_KEY) ?? ""; } catch { return ""; } };
export const input = "min-h-[48px] w-full rounded-[14px] bg-tint px-4 outline-none focus:shadow-[inset_0_0_0_2px_var(--color-ink)] aria-[invalid=true]:shadow-[inset_0_0_0_2px_#C2410C]";

/** The booking form: date, name, WhatsApp, email, how to pay, and the booking rules. The price is worked out again on the server. */
export function BookForm({ q, holdCode, total, dateLabel, minDate, date, dueNow: shown, payInFull, rules, card }: { q: string; holdCode: string | null; total: number; dateLabel: string; minDate: string; date: string | null; dueNow: number; payInFull: boolean; rules: string[]; card: boolean }) {
  const [state, act, busy] = useActionState<FormState, FormData>(createBooking, null), t = useTranslations("Book");
  const wish = useSyncExternalStore(noSub, readWish, () => "");
  const router = useRouter();
  // A round trip's price depends on the arrival date (Christmas–New Year hotel nights, decisions.md 2026-12-11): show it again for the date picked.
  const pickDate = (v: string) => {
    if (!(q.includes("trip=") || q.includes("plan=")) || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return; // a Kotiya 2.0 plan too
    const u = new URLSearchParams(window.location.search);
    u.set("from", v);
    router.replace(`?${u}`, { scroll: false });
  };
  const bad = (f: string) => (state?.field === f ? true : undefined);
  // The price the guest has seen; after "The price changed …" it is the new one, so pressing Book again books at it.
  const seen = state?.price?.total ?? total, dueNow = state?.price?.dueNow ?? shown;
  return (
    <form onSubmit={keep(act)} className="grid gap-4" noValidate>
      <input type="hidden" name="q" value={q} />
      <input type="hidden" name="seen" value={seen} />
      {holdCode && <input type="hidden" name="quote" value={holdCode} />}
      <input type="hidden" name="wish" value={wish} />
      <label className="grid gap-1"><b className="font-semibold">{dateLabel}</b>
        <input type="date" name="date" required min={minDate} defaultValue={date ?? ""} onChange={(e) => pickDate(e.target.value)} aria-invalid={bad("date")} className={input} /></label>
      <ChargedInUsd />
      <GuestFields bad={bad} card={card} rules={rules} wish={wish} />
      {state?.error && <p role="alert" className="flex gap-2 rounded-[14px] bg-[#FFF1E0] p-3 font-medium"><Icon name="close" className="mt-0.5 shrink-0" />{state.error}</p>}
      <button type="submit" disabled={busy} className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-lime px-6 text-[17px] font-medium disabled:opacity-60">
        {busy ? t("saving") : t("book", { money: formatMoney(dueNow), full: payInFull ? "yes" : "no" })} <Icon name="chev" /></button>
      <p className="text-center text-small text-mute">{payInFull ? t("footFull") : t("footDeposit")} {t("nothingCharged")}</p>
    </form>
  );
}

/** You, How to pay, and the booking rules with "I agree": the same on Book and the basket checkout. */
export function GuestFields({ bad, card, rules, wish }: { bad: (f: string) => true | undefined; card: boolean; rules: string[]; wish: string }) {
  const [method, setMethod] = useState(card ? "payhere" : "bank_transfer"), t = useTranslations("Book.Guest");
  return (<>
    <fieldset className="grid gap-2"><legend className="mb-1 font-semibold">{t("you")}</legend>
      <input name="name" autoComplete="name" placeholder={t("name")} aria-label={t("name")} required aria-invalid={bad("name")} className={input} />
      <input name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder={t("whatsappPh")} aria-label={t("whatsappLabel")} required aria-invalid={bad("whatsapp")} className={input} />
      <input name="email" type="email" inputMode="email" autoComplete="email" placeholder={t("email")} aria-label={t("email")} required aria-invalid={bad("email")} className={input} />
    </fieldset>
    {wish && <p className="text-small text-mute">{t("wish", { wish })}</p>}
    <label className="grid gap-1"><b className="font-semibold">{t("request")}</b>
      <textarea name="request" rows={4} maxLength={1000} aria-describedby="request-hint" className={input + " py-3"} />
      <small id="request-hint" className="text-small text-mute">{t("requestHint")}</small></label>
    <fieldset className="grid gap-2"><legend className="mb-1 font-semibold">{t("howPay")}</legend>
      <label className={`flex min-h-[56px] items-center gap-3 rounded-[14px] bg-tint px-4 ${card ? "" : "opacity-60"}`}><input type="radio" name="method" value="payhere" disabled={!card} checked={method === "payhere"} onChange={() => setMethod("payhere")} className="size-5 accent-ink" />
        <span className="grid"><b className="font-semibold">{t("card")}</b><small className="text-small text-mute">{card ? t("cardLine") : t("opensSoon")}</small></span></label>
      <label className="flex min-h-[56px] items-center gap-3 rounded-[14px] bg-tint px-4"><input type="radio" name="method" value="bank_transfer" checked={method === "bank_transfer"} onChange={() => setMethod("bank_transfer")} className="size-5 accent-ink" />
        <span className="grid"><b className="font-semibold">{t("bank")}</b><small className="text-small text-mute">{t("bankLine")}</small></span></label>
      {method === "payhere" && <input name="country" autoComplete="country-name" placeholder={t("country")} aria-label={t("country")} aria-invalid={bad("country")} className={input} />}
    </fieldset>
    <div className="rounded-[16px] bg-tint px-4 py-2">
      <details><summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">{t("rules")} <Icon name="down" size={16} /></summary>
        <ul className="mb-2 grid list-disc gap-1 pl-5 text-[15px]">{rules.map((r) => <li key={r}>{r}</li>)}</ul></details>
      <label className="mt-2 flex min-h-[44px] items-center gap-3"><input type="checkbox" name="agree" className="size-5 shrink-0 accent-ink" aria-invalid={bad("agree")} /><span>{t.rich("agree", { terms: (x) => <Link href="/terms" target="_blank" className="underline">{x}</Link> })}</span></label>
    </div>
  </>);
}
