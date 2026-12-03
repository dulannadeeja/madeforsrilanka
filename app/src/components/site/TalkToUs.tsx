"use client";
import Image from "next/image";
import { useActionState, useState } from "react";
import { askCallback, type CallbackState } from "@/lib/talk/callback";
import { keep } from "../ui/keep";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Sheet } from "../ui/Sheet";

/** "Talk to us" (Dulan, 2026-12-01): WhatsApp · Call me back · Email · Phone. The phone number comes from the owner. */
export const CONTACT = { whatsapp: "", email: "hello@madeforsrilanka.com", phone: "" };

export function TalkSheet({ open, onClose, start = "talk" }: { open: boolean; onClose: () => void; start?: "talk" | "callback" }) {
  const [view, setView] = useState<"talk" | "callback" | null>(null), v = view ?? start;
  const close = () => { setView(null); onClose(); };
  return (
    <Sheet open={open} onClose={close} title={v === "callback" ? "Call me back" : "Talk to us"}>
      {v === "callback" ? <CallbackForm onDone={close} /> : <>
        <p className="mb-4 text-lead text-mute">A real person from our crew answers, 7am–10pm Sri Lanka time.</p>
        <div className="grid gap-2.5">
          <Button variant="ink" large full disabled={!CONTACT.whatsapp}><Icon name="chat" /> WhatsApp us</Button>
          <Button variant="outline" large full onClick={() => setView("callback")}>Call me back</Button>
          <a href={`mailto:${CONTACT.email}`} className="inline-flex min-h-[54px] w-full items-center justify-center rounded-full text-[17px] font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">Email us</a>
          <p className="mt-1.5"><b>Phone</b> {CONTACT.phone || <span className="text-mute">+94 XX XXX XXXX (owner to give the number)</span>}</p>
        </div></>}
    </Sheet>
  );
}

const field = "min-h-[48px] w-full rounded-[14px] bg-tint px-4 outline-none focus:shadow-[inset_0_0_0_2px_var(--color-ink)] aria-[invalid=true]:shadow-[inset_0_0_0_2px_#C2410C]";
/** Mockup callback sheet: free, no sign-up. Name, phone with country code, best time. */
function CallbackForm({ onDone }: { onDone: () => void }) {
  const [state, act, busy] = useActionState<CallbackState, FormData>(askCallback, null);
  const bad = (f: string) => (state?.field === f ? true : undefined);
  if (state?.ok) return (
    <div className="grid gap-3" role="status"><p className="text-lead">Thank you. We will call you at the time you chose.</p>
      <Button variant="ink" large full onClick={onDone}>Done</Button></div>);
  return (
    <form onSubmit={keep(act)} className="grid gap-3" noValidate>
      <p className="text-small font-semibold text-mute">Free · no sign-up</p>
      <label className="grid gap-1"><b className="font-semibold">Your name</b><input name="name" autoComplete="name" aria-invalid={bad("name")} className={field} /></label>
      <label className="grid gap-1"><b className="font-semibold">Phone, with country code</b><input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+44 …" aria-invalid={bad("phone")} className={field} /></label>
      <label className="grid gap-1"><b className="font-semibold">Best time for you</b><input name="time" placeholder="e.g. weekdays after 6pm, my time" className={field} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" />
      {state?.error && <p role="alert" className="rounded-[14px] bg-[#FFF1E0] p-3 font-medium">{state.error}</p>}
      <Button type="submit" variant="lime" large full disabled={busy}>{busy ? "Sending…" : "Ask for a call"}</Button>
      <p className="text-small text-mute">A real person from our crew calls you, 7am–10pm Sri Lanka time (GMT+5:30).</p>
    </form>
  );
}

/** Floating pill, bottom right. */
export function TalkButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Talk to us. A real person from our crew answers."
        className="fixed bottom-[calc(18px+env(safe-area-inset-bottom,0px))] in-data-[bar]:bottom-[calc(96px+env(safe-area-inset-bottom,0px))] lg:in-data-[bar]:bottom-[calc(18px+env(safe-area-inset-bottom,0px))] in-data-[barall]:bottom-[calc(96px+env(safe-area-inset-bottom,0px))] lg:in-data-[barall]:bottom-[calc(96px+env(safe-area-inset-bottom,0px))] right-4 z-30 print:hidden flex min-h-14 items-center gap-2.5 rounded-full bg-ink py-1.5 pl-1.5 pr-5 font-semibold text-white shadow-[0_14px_30px_rgba(20,20,15,.25)]">
        <span className="grid size-[46px] place-items-center rounded-full bg-lime"><Image src="/img/kotiya-head.svg" alt="" width={36} height={36} /></span>
        <span className="grid leading-tight">Talk to us<small className="hidden text-small font-normal opacity-80 sm:block">Real people · 7am–10pm</small></span>
      </button>
      <TalkSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** "Prefer to talk?" strip, above every footer. */
export function TalkStrip() {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-line bg-card py-5">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4">
        <p className="text-[17px]"><b>Prefer to talk?</b> A real person answers, 7am–10pm Sri Lanka time.</p>
        <Button variant="ink" large onClick={() => setOpen(true)}>Talk to us</Button>
      </div>
      <TalkSheet open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

/** Footer "Talk to us" column (mockup footer): WhatsApp and Call me back open the Talk sheet; Email opens the mail app. */
export function FooterTalk() {
  const [open, setOpen] = useState<"talk" | "callback" | null>(null);
  const row = "flex min-h-[44px] items-center text-left text-[15px]";
  return (
    <div><h3 className="mb-1.5 text-[15px] font-medium">Talk to us</h3>
      <ul className="grid">
        <li><button type="button" onClick={() => setOpen("talk")} className={row}>WhatsApp, 7am–10pm</button></li>
        <li><a href={`mailto:${CONTACT.email}`} className={row}>Email</a></li>
        <li><button type="button" onClick={() => setOpen("callback")} className={row}>Call me back</button></li>
      </ul>
      <TalkSheet open={!!open} start={open ?? "talk"} onClose={() => setOpen(null)} />
    </div>
  );
}
