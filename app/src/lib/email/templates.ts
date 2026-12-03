import { formatMoney } from "@/lib/pricing/currency";
import type { Mail } from "./send";

/**
 * The emails guests get (step 6 part 3). Plain words, one idea per line; every email has a plain-text copy.
 * Money comes from the booking or the server's own quote, never from the browser.
 */
type Line = { label: string; sub?: string; amount: number };
export type BookingMail = {
  to: string; name: string; ref: string; title: string; summary: string[]; lines: Line[]; total: number; due: number; payInFull: boolean;
  kind: "trip" | "day_trip" | "car_hire"; date: string | null; method: "bank_transfer" | "payhere"; ownHotels: boolean;
  /** absolute links */ myBooking: string; payLink?: string;
  bank: { sample: boolean; note?: string; rows: string[][] };
};
export type ReceiptMail = { to: string; name: string; ref: string; title: string; paid: number; total: number; providerRef: string; myBooking: string };
export type PlanMail = { to: string; title: string; summary: string[]; lines: Line[]; total: number; planLink: string; bookLink: string; sample: boolean };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const first = (name: string) => name.trim().split(/\s+/)[0] || "there";
export const longDate = (d: string | null) => (d ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "");

const DATE_WORD = { trip: "Arriving", day_trip: "Day", car_hire: "First day" } as const;

/* ---- building blocks: an HTML part and a text part side by side ---- */
type Part = [html: string, text: string];
const p = (s: string): Part => [`<p style="margin:0 0 14px">${esc(s)}</p>`, s];
const h = (s: string): Part => [`<h2 style="margin:22px 0 8px;font-size:18px">${esc(s)}</h2>`, `\n${s.toUpperCase()}`];
const button = (label: string, href: string): Part => [
  `<p style="margin:18px 0"><a href="${esc(href)}" style="display:inline-block;background:#d4f53c;color:#14130f;text-decoration:none;font-weight:600;padding:14px 24px;border-radius:999px">${esc(label)}</a></p>`,
  `${label}: ${href}`];
const table = (rows: [string, string, boolean?][]): Part => [
  `<table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 14px">${rows.map(([a, b, bold]) =>
    `<tr><td style="padding:6px 0;border-bottom:1px solid #e8e1d2">${bold ? `<b>${esc(a)}</b>` : esc(a)}</td><td style="padding:6px 0 6px 12px;border-bottom:1px solid #e8e1d2;text-align:right;white-space:nowrap">${bold ? `<b>${esc(b)}</b>` : esc(b)}</td></tr>`).join("")}</table>`,
  rows.map(([a, b]) => `${a}: ${b}`).join("\n")];
const list = (items: string[]): Part => [`<ul style="margin:0 0 14px;padding-left:20px">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`, items.map((i) => `- ${i}`).join("\n")];

function mail(to: string, subject: string, parts: Part[], key?: string): Mail {
  const foot: Part[] = [p("MadeForSriLanka · private Sri Lanka trips with your own driver-guide"), p("Questions? Just reply to this email.")];
  const html = `<!doctype html><html><body style="margin:0;background:#f6f1e7;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#14130f">
<div style="max-width:560px;margin:0 auto;padding:24px 16px"><div style="background:#ffffff;border-radius:20px;padding:24px">
${parts.map((x) => x[0]).join("\n")}</div><div style="padding:16px 8px;color:#6b665c;font-size:14px">${foot.map((x) => x[0]).join("")}</div></div></body></html>`;
  const text = [...parts, ...foot].map((x) => x[1]).join("\n\n");
  return { to, subject, html, text, key };
}

const priceRows = (lines: Line[], total: number): [string, string, boolean?][] =>
  [...lines.map((l): [string, string] => [l.sub ? `${l.label} (${l.sub})` : l.label, formatMoney(l.amount)]), ["Total", formatMoney(total), true]];

/** Sent when a booking is saved: the code, what was booked, what to pay and how, and the My booking link. */
export function bookingEmail(m: BookingMail): Mail {
  const card = m.method === "payhere", rest = m.total - m.due;
  const parts: Part[] = [
    [`<h1 style="margin:0 0 12px;font-size:24px">Thank you, ${esc(first(m.name))}! Your code is ${esc(m.ref)}</h1>`, `Thank you, ${first(m.name)}! Your code is ${m.ref}`],
    p(`${m.title}${m.date ? ` · ${DATE_WORD[m.kind]}: ${longDate(m.date)}` : ""}`),
    list(m.summary),
    h("Price"), table(priceRows(m.lines, m.total)),
    h(card ? "Pay by card" : "Pay by bank transfer"),
    p(m.payInFull ? `Pay now: ${formatMoney(m.due)}.` : `Pay now: ${formatMoney(m.due)} (deposit). The rest, ${formatMoney(rest)}, when you arrive.`),
  ];
  if (card) {
    parts.push(p("If your card payment did not finish, you can pay from this link."));
    if (m.payLink) parts.push(button(`Pay ${formatMoney(m.due)} by card`, m.payLink));
  } else {
    parts.push(table(m.bank.rows.map(([a, b]): [string, string] => [a, b])), p(`Write ${m.ref} as the payment reference.`));
    if (m.bank.sample) parts.push(p(m.bank.note ?? "Sample bank details."));
  }
  if (m.ownHotels) parts.push(h("Your hotels"), p("You book the hotels yourself. Add each one in My booking, up to 14 days before you arrive."));
  parts.push(h("My booking"), p("Everything about your trip is on this page. Keep this email: the link opens it."), button("Open my booking", m.myBooking),
    p(`You can also open it with your code ${m.ref} and your WhatsApp number or email.`),
    p("Your crew messages you on WhatsApp within 24 hours."));
  return mail(m.to, `Your booking ${m.ref} · ${m.title}`, parts, `booking-${m.ref}`);
}

/** Sent once when a card payment is confirmed by PayHere. */
export function receiptEmail(m: ReceiptMail): Mail {
  const rest = m.total - m.paid;
  return mail(m.to, `Payment received · ${m.ref}`, [
    [`<h1 style="margin:0 0 12px;font-size:24px">Paid. Thank you, ${esc(first(m.name))}!</h1>`, `Paid. Thank you, ${first(m.name)}!`],
    p(`We received your card payment for ${m.title}.`),
    table([["Booking code", m.ref], ["Paid by card", formatMoney(m.paid), true], ...(rest > 0 ? [["Left to pay when you arrive", formatMoney(rest)] as [string, string]] : []), ["Card payment number (PayHere)", m.providerRef]]),
    p(rest > 0 ? "Your trip is booked. You pay the rest when you arrive." : "Your trip is booked and paid in full."),
    button("Open my booking", m.myBooking),
  ], `receipt-${m.ref}-${m.providerRef}`);
}

/** "Send me this plan": the trip, every price and a link that opens this exact plan. Sent once; no sign-up. */
export function planEmail(m: PlanMail): Mail {
  return mail(m.to, `Your Sri Lanka trip plan: ${m.title}`, [
    [`<h1 style="margin:0 0 12px;font-size:24px">Your trip plan: ${esc(m.title)}</h1>`, `Your trip plan: ${m.title}`],
    list(m.summary),
    h("Price"), table(priceRows(m.lines, m.total)),
    ...(m.sample ? [p("These are sample prices for now.")] : []),
    p("The link opens this exact plan. Change anything you like, or share it with the people you travel with."),
    button("Open my plan", m.planLink),
    button("Book this trip", m.bookLink),
    p("We send this email once. No spam."),
  ]);
}

export type CallbackMail = { to: string; name: string; phone: string; bestTime: string | null; id: number };
/** To our crew: a guest asked to be phoned ("Call me back"). */
export function callbackEmail(m: CallbackMail): Mail {
  return mail(m.to, `Call back: ${m.name} · ${m.phone}`, [
    [`<h1 style="margin:0 0 12px;font-size:24px">Please call ${esc(m.name)}</h1>`, `Please call ${m.name}`],
    list([`Phone: ${m.phone}`, `Best time: ${m.bestTime || "any time, 7am–10pm Sri Lanka time"}`]),
    p(`Request number ${m.id}. Call within our hours, 7am–10pm Sri Lanka time.`),
  ]);
}
