"use client";
import Link from "next/link";
import { startTransition, useActionState, useState, useSyncExternalStore } from "react";
import { createBooking, type FormState } from "@/lib/booking/actions";
import { formatMoney } from "@/lib/pricing";
import { GUIDE_WISH_KEY } from "@/components/crew/FleetCards";
import { Icon } from "@/components/ui/Icon";

export const noSub = () => () => {};
/** Send the form without React clearing it, so a guest who gets an error keeps what they typed. */
export const keep = (act: (f: FormData) => void) => (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => act(f)); };
export const readWish = () => { try { return localStorage.getItem(GUIDE_WISH_KEY) ?? ""; } catch { return ""; } };
export const input = "min-h-[48px] w-full rounded-[14px] bg-tint px-4 outline-none focus:shadow-[inset_0_0_0_2px_var(--color-ink)] aria-[invalid=true]:shadow-[inset_0_0_0_2px_#C2410C]";

/** The booking form: date, name, WhatsApp, email, how to pay, and the booking rules. The price is worked out again on the server. */
export function BookForm({ q, dateLabel, minDate, date, dueNow, payInFull, rules, card }: { q: string; dateLabel: string; minDate: string; date: string | null; dueNow: number; payInFull: boolean; rules: string[]; card: boolean }) {
  const [state, act, busy] = useActionState<FormState, FormData>(createBooking, null);
  const wish = useSyncExternalStore(noSub, readWish, () => "");
  const bad = (f: string) => (state?.field === f ? true : undefined);
  return (
    <form onSubmit={keep(act)} className="grid gap-4" noValidate>
      <input type="hidden" name="q" value={q} />
      <input type="hidden" name="wish" value={wish} />
      <label className="grid gap-1"><b className="font-semibold">{dateLabel}</b>
        <input type="date" name="date" required min={minDate} defaultValue={date ?? ""} aria-invalid={bad("date")} className={input} /></label>
      <GuestFields bad={bad} card={card} rules={rules} wish={wish} />
      {state?.error && <p role="alert" className="flex gap-2 rounded-[14px] bg-[#FFF1E0] p-3 font-medium"><Icon name="close" className="mt-0.5 shrink-0" />{state.error}</p>}
      <button type="submit" disabled={busy} className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-lime px-6 text-[17px] font-medium disabled:opacity-60">
        {busy ? "Saving…" : `Book · ${formatMoney(dueNow)} ${payInFull ? "to pay" : "deposit"}`} <Icon name="chev" /></button>
      <p className="text-center text-small text-mute">{payInFull ? "Free cancellation until 24 hours before." : "Rest paid on arrival · full refund if you cancel 30+ days before, minus payment fees."} Nothing is charged on this page.</p>
    </form>
  );
}

/** You, How to pay, and the booking rules with "I agree": the same on Book and the basket checkout. */
export function GuestFields({ bad, card, rules, wish }: { bad: (f: string) => true | undefined; card: boolean; rules: string[]; wish: string }) {
  const [method, setMethod] = useState(card ? "payhere" : "bank_transfer");
  return (<>
    <fieldset className="grid gap-2"><legend className="mb-1 font-semibold">You</legend>
      <input name="name" autoComplete="name" placeholder="Your name" aria-label="Your name" required aria-invalid={bad("name")} className={input} />
      <input name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="WhatsApp, with country code (+44 …)" aria-label="WhatsApp number, with country code" required aria-invalid={bad("whatsapp")} className={input} />
      <input name="email" type="email" inputMode="email" autoComplete="email" placeholder="Email, for your receipt" aria-label="Email, for your receipt" required aria-invalid={bad("email")} className={input} />
    </fieldset>
    {wish && <p className="text-small text-mute">Driver-guide wish: {wish} · we confirm within 24 hours.</p>}
    <fieldset className="grid gap-2"><legend className="mb-1 font-semibold">How to pay</legend>
      <label className={`flex min-h-[56px] items-center gap-3 rounded-[14px] bg-tint px-4 ${card ? "" : "opacity-60"}`}><input type="radio" name="method" value="payhere" disabled={!card} checked={method === "payhere"} onChange={() => setMethod("payhere")} className="size-5 accent-ink" />
        <span className="grid"><b className="font-semibold">Card (PayHere)</b><small className="text-small text-mute">{card ? "Visa, Mastercard, Amex. You pay on PayHere's secure page" : "Opens soon"}</small></span></label>
      <label className="flex min-h-[56px] items-center gap-3 rounded-[14px] bg-tint px-4"><input type="radio" name="method" value="bank_transfer" checked={method === "bank_transfer"} onChange={() => setMethod("bank_transfer")} className="size-5 accent-ink" />
        <span className="grid"><b className="font-semibold">Bank transfer</b><small className="text-small text-mute">We show our bank details on the next page</small></span></label>
      {method === "payhere" && <input name="country" autoComplete="country-name" placeholder="Country you live in" aria-label="Country you live in" aria-invalid={bad("country")} className={input} />}
    </fieldset>
    <div className="rounded-[16px] bg-tint px-4 py-2">
      <details><summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">Booking rules <Icon name="down" size={16} /></summary>
        <ul className="mb-2 grid list-disc gap-1 pl-5 text-[15px]">{rules.map((r) => <li key={r}>{r}</li>)}</ul></details>
      <label className="mt-2 flex min-h-[44px] items-center gap-3"><input type="checkbox" name="agree" className="size-5 shrink-0 accent-ink" aria-invalid={bad("agree")} /><span>I agree to the booking rules and the <Link href="/terms" target="_blank" className="underline">booking terms</Link></span></label>
    </div>
  </>);
}
