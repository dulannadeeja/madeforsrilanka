"use client";
import Image from "next/image";
import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { askCallback, type CallbackState } from "@/lib/talk/callback";
import { keep } from "../ui/keep";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Sheet } from "../ui/Sheet";

/** "Talk to us" (Dulan, 2026-12-01): WhatsApp · Call me back · Email · Phone. The phone number comes from the owner. */
export const CONTACT = { whatsapp: "", email: "hello@madeforsrilanka.com", phone: "" };

export function TalkSheet({ open, onClose, start = "talk" }: { open: boolean; onClose: () => void; start?: "talk" | "callback" }) {
  const t = useTranslations("Talk"), [view, setView] = useState<"talk" | "callback" | null>(null), v = view ?? start;
  const close = () => { setView(null); onClose(); };
  return (
    <Sheet open={open} onClose={close} title={v === "callback" ? t("callback") : t("title")}>
      {v === "callback" ? <CallbackForm onDone={close} /> : <>
        <p className="mb-4 text-lead text-mute">{t("intro")}</p>
        <div className="grid gap-2.5">
          <Button variant="ink" large full disabled={!CONTACT.whatsapp}><Icon name="chat" /> {t("whatsapp")}</Button>
          <Button variant="outline" large full onClick={() => setView("callback")}>{t("callback")}</Button>
          <a href={`mailto:${CONTACT.email}`} className="inline-flex min-h-[54px] w-full items-center justify-center rounded-full text-[17px] font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">{t("email")}</a>
          <p className="mt-1.5"><b>{t("phone")}</b> {CONTACT.phone || <span className="text-mute">{t("phoneSample")}</span>}</p>
        </div></>}
    </Sheet>
  );
}

const field = "min-h-[48px] w-full rounded-[14px] bg-tint px-4 outline-none focus:shadow-[inset_0_0_0_2px_var(--color-ink)] aria-[invalid=true]:shadow-[inset_0_0_0_2px_#C2410C]";
/** Mockup callback sheet: free, no sign-up. Name, phone with country code, best time. */
function CallbackForm({ onDone }: { onDone: () => void }) {
  const t = useTranslations("Callback"), [state, act, busy] = useActionState<CallbackState, FormData>(askCallback, null);
  const bad = (f: string) => (state?.field === f ? true : undefined);
  if (state?.ok) return (
    <div className="grid gap-3" role="status"><p className="text-lead">{t("thanks")}</p>
      <Button variant="ink" large full onClick={onDone}>{t("done")}</Button></div>);
  return (
    <form onSubmit={keep(act)} className="grid gap-3" noValidate>
      <p className="text-small font-semibold text-mute">{t("free")}</p>
      <label className="grid gap-1"><b className="font-semibold">{t("name")}</b><input name="name" autoComplete="name" aria-invalid={bad("name")} className={field} /></label>
      <label className="grid gap-1"><b className="font-semibold">{t("phone")}</b><input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={t("phoneHint")} aria-invalid={bad("phone")} className={field} /></label>
      <label className="grid gap-1"><b className="font-semibold">{t("time")}</b><input name="time" placeholder={t("timeHint")} className={field} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" />
      {state?.error && <p role="alert" className="rounded-[14px] bg-[#FFF1E0] p-3 font-medium">{state.error}</p>}
      <Button type="submit" variant="lime" large full disabled={busy}>{busy ? t("sending") : t("send")}</Button>
      <p className="text-small text-mute">{t("note")}</p>
    </form>
  );
}

/** Floating pill, bottom right. */
export function TalkButton() {
  const t = useTranslations("Talk"), [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t("pill")}
        className="fixed bottom-[calc(18px+env(safe-area-inset-bottom,0px))] in-data-[bar]:bottom-[calc(96px+env(safe-area-inset-bottom,0px))] lg:in-data-[bar]:bottom-[calc(18px+env(safe-area-inset-bottom,0px))] in-data-[barall]:bottom-[calc(96px+env(safe-area-inset-bottom,0px))] lg:in-data-[barall]:bottom-[calc(96px+env(safe-area-inset-bottom,0px))] right-4 z-30 print:hidden max-lg:in-data-[notalk]:hidden flex min-h-14 items-center gap-2.5 rounded-full bg-ink py-1.5 pl-1.5 pr-5 font-semibold text-white shadow-[0_14px_30px_rgba(20,20,15,.25)]">
        {/* One Kotiya on screen (Dulan, 2026-12-07): while home "Plan your kind of trip" is on screen (body[data-kzone]), a chat icon replaces the head. */}
        <span className="grid size-[46px] place-items-center rounded-full bg-lime text-ink">
          <Image src="/img/kotiya-head.svg" alt="" width={36} height={36} className="in-data-[kzone]:hidden" />
          <Icon name="chat" size={22} className="hidden in-data-[kzone]:block" />
        </span>
        <span className="grid leading-tight">{t("title")}<small className="hidden text-small font-normal opacity-80 sm:block">{t("pillSub")}</small></span>
      </button>
      <TalkSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** "Prefer to talk?" strip, above every footer. */
export function TalkStrip() {
  const t = useTranslations("Talk"), [open, setOpen] = useState(false);
  return (
    <div className="border-t border-line bg-card py-5">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4">
        <p className="text-[17px]">{t.rich("strip", { b: (x) => <b>{x}</b> })}</p>
        <Button variant="ink" large onClick={() => setOpen(true)}>{t("title")}</Button>
      </div>
      <TalkSheet open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

/** Footer "Talk to us" column (mockup footer): WhatsApp and Call me back open the Talk sheet; Email opens the mail app. */
export function FooterTalk() {
  const t = useTranslations("Talk");
  const [open, setOpen] = useState<"talk" | "callback" | null>(null);
  const row = "flex min-h-[44px] items-center text-left text-[15px]";
  return (
    <div><h3 className="mb-1.5 text-[15px] font-medium">{t("title")}</h3>
      <ul className="grid">
        <li><button type="button" onClick={() => setOpen("talk")} className={row}>{t("footerWhatsapp")}</button></li>
        <li><a href={`mailto:${CONTACT.email}`} className={row}>{t("footerEmail")}</a></li>
        <li><button type="button" onClick={() => setOpen("callback")} className={row}>{t("callback")}</button></li>
      </ul>
      <TalkSheet open={!!open} start={open ?? "talk"} onClose={() => setOpen(null)} />
    </div>
  );
}
