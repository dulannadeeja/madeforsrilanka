"use client";
import Image from "next/image";
import { useState } from "react";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Sheet } from "../ui/Sheet";

/** "Talk to us" (Dulan, 2026-12-01): WhatsApp · Call me back · Email · Phone. The phone number comes from the owner. */
export const CONTACT = { whatsapp: "", email: "hello@madeforsrilanka.com", phone: "" };

export function TalkSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Talk to us">
      <p className="mb-4 text-lead text-mute">A real person from our crew answers, 7am–10pm Sri Lanka time.</p>
      <div className="grid gap-2.5">
        <Button variant="ink" large full disabled={!CONTACT.whatsapp}><Icon name="chat" /> WhatsApp us</Button>
        <Button variant="outline" large full>Call me back</Button>
        <a href={`mailto:${CONTACT.email}`} className="inline-flex min-h-[54px] w-full items-center justify-center rounded-full text-[17px] font-medium shadow-[inset_0_0_0_1.5px_var(--color-ink)]">Email us</a>
        <p className="mt-1.5"><b>Phone</b> {CONTACT.phone || <span className="text-mute">+94 XX XXX XXXX (owner to give the number)</span>}</p>
      </div>
    </Sheet>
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
  const [open, setOpen] = useState(false);
  const row = "flex min-h-[44px] items-center text-left text-[15px]";
  return (
    <div><h3 className="mb-1.5 text-[15px] font-medium">Talk to us</h3>
      <ul className="grid">
        <li><button type="button" onClick={() => setOpen(true)} className={row}>WhatsApp, 7am–10pm</button></li>
        <li><a href={`mailto:${CONTACT.email}`} className={row}>Email</a></li>
        <li><button type="button" onClick={() => setOpen(true)} className={row}>Call me back</button></li>
      </ul>
      <TalkSheet open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
