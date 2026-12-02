"use client";
import { useActionState, useState } from "react";
import { sendPlan, type PlanState } from "@/lib/email/send-plan";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { keep } from "./BookForm";

const input = "min-h-[48px] w-full rounded-[14px] bg-tint px-4 outline-none focus:shadow-[inset_0_0_0_2px_var(--color-ink)] aria-[invalid=true]:shadow-[inset_0_0_0_2px_#C2410C]";

/**
 * "Send me this plan" (decisions.md 2026-11-29): no sign-up. Emails the plan once, with a link that opens this exact plan.
 * "Share this plan" and "Copy link" give the same link, for a partner (on phones, Share opens WhatsApp and the rest).
 * `path` is the trip page with the plan (/trips/<slug>?…); `q` is the same plan as the booking link query (trip=<slug>&…).
 */
export function SendPlan({ path, q, title, variant = "outline", className }: { path: string; q: string; title: string; variant?: "outline" | "ink"; className?: string }) {
  const [open, setOpen] = useState(false), [note, setNote] = useState("");
  const [state, act, busy] = useActionState<PlanState, FormData>(sendPlan, null);
  const link = () => location.origin + path;
  const copy = async () => { try { await navigator.clipboard.writeText(link()); setNote("Link copied. Paste it to the people you travel with."); } catch { window.prompt("Copy this link:", link()); } };
  const share = async () => { if (navigator.share) { try { await navigator.share({ title: `${title} · MadeForSriLanka`, text: "Our Sri Lanka trip plan, with every price:", url: link() }); } catch { /* closed */ } } else copy(); };
  return (<>
    <Button variant={variant} large full onClick={() => { setNote(""); setOpen(true); }} className={className}>Send me this plan</Button>
    <Sheet open={open} onClose={() => setOpen(false)} title="Send me this plan">
      {state?.ok ? <div className="grid gap-3" role="status">
        <h3 className="text-[24px] font-medium">Sent! Check your email.</h3>
        <p>{title} and every price, sent to <b>{state.to}</b>. Open the link any time to change it or book.</p>
        <p className="text-small text-mute">Not there in a few minutes? Look in your spam folder.</p>
        <div className="grid gap-2 sm:grid-cols-2"><Button variant="ink" large onClick={() => setOpen(false)}>Done</Button><Button variant="outline" large onClick={share}>Share this plan</Button></div>
      </div> : <form onSubmit={keep(act)} className="grid gap-4" noValidate>
        <p className="text-small font-semibold uppercase tracking-wide text-mute">No sign-up</p>
        <p><b>{title}</b>, with every price and a link that opens this exact plan.</p>
        <input type="hidden" name="q" value={q} />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" />
        <label className="grid gap-1"><b className="font-semibold">Email address</b>
          <input name="email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" required aria-invalid={state?.error ? true : undefined} aria-describedby={state?.error ? "sp-err" : undefined} className={input} /></label>
        <label className="flex min-h-[44px] items-start gap-3"><input type="checkbox" name="followUp" className="mt-1 size-5 shrink-0 accent-ink" /><span>A real person from our crew may message me with ideas (you can say no)</span></label>
        {state?.error && <p id="sp-err" role="alert" className="rounded-[14px] bg-[#FDECE3] p-3 text-[#9A3412]">{state.error}</p>}
        <Button type="submit" large full chevron disabled={busy}>{busy ? "Sending…" : "Send my plan"}</Button>
        <div className="grid grid-cols-2 gap-2"><Button type="button" variant="outline" onClick={share}>Share this plan</Button><Button type="button" variant="outline" onClick={copy}>Copy link</Button></div>
        {note && <p role="status" className="text-small">{note}</p>}
        <p className="text-small text-mute">We send it once. No spam. The link opens this exact plan, so you can change it later.</p>
      </form>}
    </Sheet>
  </>);
}
