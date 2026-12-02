import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/data/catalog";
import { get } from "@/lib/pricing";
import { TERMS_VERSION } from "@/lib/booking/terms";

export const metadata: Metadata = { title: "Booking terms · MadeForSriLanka", description: "The rules for booking a private Sri Lanka trip, day trip or car hire with MadeForSriLanka: deposit, cancelling, refunds, changes, hotels and insurance." };
export const revalidate = 300;

/**
 * Booking terms (decisions.md: payment, cancellation, refunds, date change, hotels, fair use, price rises, insurance, data retention).
 * Drafted by Claude from the decided rules (Dulan, 2026-12-02: "I draft, owner reads"). Only decided rules go here.
 * Change a rule in ../../../../decisions.md first, then here and in the short list on /book. A new version changes TERMS_VERSION.
 */
export default async function Page() {
  const { settings } = await getCatalog();
  const dep = get(settings, "booking.deposit_percent");
  const S: [string, string[]][] = [
    ["Who we are", [
      "MadeForSriLanka plans and runs private trips in Sri Lanka, with your own driver-guide. We are based on the south coast, near Galle and Elpitiya.",
      "Our company registration is in progress. We add the company name and number here when it is done.",
    ]],
    ["Paying", [
      `Round trips: you pay a ${dep}% deposit when you book. You pay the rest when you arrive, by a card link or in cash to your driver-guide (US dollars, euros or Sri Lankan rupees). Your driver-guide gives you a receipt.`,
      "Day trips and car hire for one day: you pay the full price when you book.",
      "Car hire for more than one day: you pay the deposit when you book, and the rest when you arrive.",
      "We charge in US dollars. Prices in other currencies are a guide only.",
      "Card payments go through PayHere. We never see your card number.",
    ]],
    ["If you cancel", [
      "Round trips and car hire for more than one day:",
      "30 days or more before you arrive: a full refund, minus the payment fees.",
      "15 to 29 days before: we keep half of the deposit.",
      "Less than 15 days before, or if you don't come: we keep the deposit.",
      "Day trips and car hire for one day: free to cancel until 24 hours before.",
      "To cancel, tell us on WhatsApp or by email, with your booking code.",
    ]],
    ["If we cancel", ["If we have to cancel, you choose: a full refund, or a new date for free."]],
    ["Refunds", ["We refund the same way you paid (card to card, bank to bank), within 14 days. Only the payment fees are taken off."]],
    ["Changing your dates", [
      "You can move your trip once, for free, until 30 days before you arrive. The new dates must be within 12 months.",
      "If hotel or season prices are different on the new dates, the price changes too. Later changes follow the cancelling rules.",
    ]],
    ["Hotels", [
      "We confirm every hotel within 24 hours of your booking. If a hotel is full, we offer one of the same level. If you don't want it, you get a full refund.",
      "If you book your own hotels: add them in My booking up to 14 days before you arrive. Hotels far from a stop can add a driving cost. We tell you before you pay.",
      "If you skip a hotel night that was already paid and cannot be refunded, it stays charged.",
    ]],
    ["Changes during your trip", [
      "Free: changing the order of places, adding rest days, and up to about 15% more km than the plan.",
      "Paid at cost: new hotels, extra days, new tickets and activities. We show the price before you say yes.",
      "Your driver-guide's day is up to 10 hours, with about 6 hours of driving at most. No driving after 8 pm, except to the airport. These limits keep you safe and always apply.",
    ]],
    ["Price rises", ["If an official price (for example a ticket) goes up after you book, we pay rises up to 5% of your trip total. For a bigger rise, we tell you before your trip. You can pay it, or remove that item and get a refund for it."]],
    ["Travel insurance", ["Every guest needs travel insurance for the whole trip."]],
    ["Your details", [
      "We use your details only to plan and run your trip, and to send you your booking, receipts and trip messages.",
      "We delete your personal details (phone, email, food and health notes) 2 years after your trip, unless you book again or ask us to keep them. Money records are kept as the law requires.",
    ]],
  ];
  return (
    <div className="mx-auto max-w-[760px] px-4 pb-24 pt-6">
      <h1 className="text-[clamp(36px,4.6vw,60px)] font-medium leading-[1] tracking-[-0.03em]">Booking terms</h1>
      <p className="mt-2 text-lead text-mute">The rules you agree to when you book. Short and plain.</p>
      <div className="mt-6 grid gap-4">
        {S.map(([h, items]) => (
          <section key={h} className="rounded-[24px] bg-card p-5">
            <h2 className="text-[22px] font-medium tracking-tight">{h}</h2>
            <div className="mt-2 grid gap-2">{items.map((i) => <p key={i}>{i}</p>)}</div>
          </section>
        ))}
      </div>
      <p className="mt-6 text-small text-mute">Version {TERMS_VERSION}. Questions? Ask us before you book. See also <Link href="/safety" className="tap underline">Safety and what if</Link>.</p>
    </div>
  );
}
