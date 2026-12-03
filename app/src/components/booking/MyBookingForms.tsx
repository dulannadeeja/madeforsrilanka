"use client";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { openBooking, saveOwnHotels, type FormState } from "@/lib/booking/actions";
import { Icon } from "@/components/ui/Icon";
import { keep } from "./BookForm";

const input = "min-h-[48px] w-full rounded-[14px] bg-tint px-4 outline-none focus:shadow-[inset_0_0_0_2px_var(--color-ink)]";
const Err = ({ s }: { s: FormState }) => (s?.error ? <p role="alert" className="flex gap-2 rounded-[14px] bg-[#FFF1E0] p-3 font-medium"><Icon name="close" className="mt-0.5 shrink-0" />{s.error}</p> : null);

export function OpenBookingForm() {
  const [s, act, busy] = useActionState<FormState, FormData>(openBooking, null), t = useTranslations("MyBooking.Forms");
  return (
    <form onSubmit={keep(act)} className="grid gap-3">
      <label className="grid gap-1"><b className="font-semibold">{t("code")}</b><input name="ref" placeholder={t("codePh")} autoComplete="off" autoCapitalize="characters" className={input} /></label>
      <label className="grid gap-1"><b className="font-semibold">{t("contact")}</b><input name="contact" autoComplete="email" className={input} /></label>
      <Err s={s} />
      <button type="submit" disabled={busy} className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-lime px-6 text-[17px] font-medium disabled:opacity-60">{t("open")} <Icon name="chev" /></button>
    </form>
  );
}

export type OwnRow = { id: number; stop: string; nights: number; hotel: string | null; town: string | null; status: string | null };
export function OwnHotelsForm({ refCode, token, rows, towns, deadline }: { refCode: string; token: string; rows: OwnRow[]; towns: [string, string][]; deadline: string }) {
  const [s, act, busy] = useActionState<FormState, FormData>(saveOwnHotels, null), t = useTranslations("MyBooking.Forms");
  return (
    <form onSubmit={keep(act)} className="grid gap-4">
      <input type="hidden" name="ref" value={refCode} /><input type="hidden" name="t" value={token} />
      <p>{t.rich("addBy", { deadline, b: (x) => <b>{x}</b> })}</p>
      {rows.map((r) => (
        <fieldset key={r.id} className="grid gap-2 rounded-[16px] bg-tint p-3">
          <legend className="sr-only">{r.stop}</legend><b className="font-semibold">{t("stopNights", { stop: r.stop, n: r.nights })}</b>
          <input name={`hotel-${r.id}`} defaultValue={r.hotel ?? ""} placeholder={t("hotelPh")} aria-label={t("hotelAria", { stop: r.stop })} className={input + " bg-card"} />
          <select name={`town-${r.id}`} defaultValue={r.town ?? ""} aria-label={t("townAria", { stop: r.stop })} className={input + " bg-card"}>
            <option value="">{t("town")}</option>{towns.map(([id, n]) => <option key={id} value={id}>{n}</option>)}
          </select>
          {r.status && <p className="text-small">{r.status}</p>}
        </fieldset>
      ))}
      <Err s={s} />
      <button type="submit" disabled={busy} className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-lime px-6 text-[17px] font-medium disabled:opacity-60">{t("save")}</button>
      <p className="text-small text-mute">{t("rough")}</p>
    </form>
  );
}
