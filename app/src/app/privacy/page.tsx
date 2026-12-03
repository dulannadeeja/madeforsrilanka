import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy · MadeForSriLanka", description: "What MadeForSriLanka keeps about you, why, who sees it, how long we keep it, and how to ask us to delete it." };

/**
 * Privacy (decisions.md: privacy, data retention, cookie banner, analytics). Drafted by Claude from the decided rules and what the
 * site does today; the owner reads it before launch. Only decided rules and true facts go here. Change decisions.md first.
 * When analytics or the Meta pixel are added, the cookie banner and this page change together.
 */
export default function Page() {
  const S: [string, string[]][] = [
    ["Who we are", [
      "MadeForSriLanka plans and runs private trips in Sri Lanka. We are based on the south coast, near Galle and Elpitiya.",
      "Our company registration is in progress. We add the company name and number here when it is done.",
      "Questions about your details: write to hello@madeforsrilanka.com.",
    ]],
    ["What we keep, and why", [
      "When you book: your name, email, WhatsApp number, the country you live in (for card payments), your trip plan and your payments. We need these to plan and run your trip, send your booking, receipts and trip messages, and keep our money records.",
      "If you tell us about food, health or walking needs, we use them only to plan your days.",
      "When you use \"Send me this plan\": your email and the plan. We send the plan once. If you tick the box, a real person from our crew may message you about it.",
      "We never ask for a copy of your passport.",
    ]],
    ["Card payments", ["Card payments go through PayHere. You type your card number on PayHere's page. We never see or keep your card number."]],
    ["Who sees your details", [
      "Our crew, to plan and run your trip.",
      "Your driver-guide sees only what the trip needs: your name, your flight and your phone number.",
      "Services that run the website for us: hosting (Vercel), our database (Neon), card payments (PayHere) and email (Resend). They keep your details only to do this work for us.",
    ]],
    ["How long we keep it", [
      "Your personal details (phone, email, food and health notes): we delete them 2 years after your trip, unless you book again or ask us to keep them.",
      "Plans you asked us to send, if you did not book: we delete them after 12 months.",
      "Money records: we keep them as long as the law requires.",
    ]],
    ["In your browser", [
      "Some things are kept only in your own browser, never sent to us: the things to do you save with the heart, your answers to Kotiya, and a driver-guide you asked for. You can clear them any time in your browser settings.",
      "The website does not use advertising cookies or tracking cookies.",
    ]],
    ["Your choices", [
      "You can ask us what we keep about you, ask us to correct it, or ask us to delete it. Write to hello@madeforsrilanka.com.",
      "We send marketing emails only if you say yes in a separate box. You can say no again any time.",
    ]],
  ];
  return (
    <div className="mx-auto max-w-[760px] px-4 pb-24 pt-6">
      <h1 className="text-[clamp(36px,4.6vw,60px)] font-medium leading-[1] tracking-[-0.03em]">Privacy</h1>
      <p className="mt-2 text-lead text-mute">What we keep about you, why, and for how long. Short and plain.</p>
      <div className="mt-6 grid gap-4">
        {S.map(([h, items]) => (
          <section key={h} className="rounded-[24px] bg-card p-5">
            <h2 className="text-[22px] font-medium tracking-tight">{h}</h2>
            <div className="mt-2 grid gap-2">{items.map((i) => <p key={i}>{i}</p>)}</div>
          </section>
        ))}
      </div>
      <p className="mt-6 text-small text-mute">Version 2026-12-03. See also our <Link href="/terms" className="tap underline">booking terms</Link>.</p>
    </div>
  );
}
