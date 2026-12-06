import { formatMoney } from "@/lib/pricing/currency";
import type { Mail } from "./send";
import type { SayMail } from "@/i18n/say";

/**
 * The emails guests get (step 6 part 3). Plain words, one idea per line; every email has a plain-text copy.
 * Money comes from the booking or the server's own quote, never from the browser.
 * The words come from messages ("Mail"): each email takes a `say` function for them.
 */
type Line = { label: string; sub?: string; amount: number };
export type BookingMail = {
  to: string; name: string; ref: string; title: string; summary: string[]; lines: Line[]; total: number; due: number; payInFull: boolean;
  kind: "trip" | "day_trip" | "car_hire"; date: string | null; method: "bank_transfer" | "payhere"; ownHotels: boolean;
  /** absolute links */ myBooking: string; payLink?: string;
  /** "Anything else you'd like?" (Dulan, 2026-12-06) */ request?: string | null;
  bank: { sample: boolean; note?: string; rows: string[][] };
};
export type ReceiptMail = { to: string; name: string; ref: string; title: string; paid: number; total: number; providerRef: string; myBooking: string };
export type PlanMail = { to: string; title: string; summary: string[]; lines: Line[]; total: number; planLink: string; bookLink: string; heldUntil: string; sample: boolean };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const first = (name: string, say: SayMail) => name.trim().split(/\s+/)[0] || say("there");
export const longDate = (d: string | null) => (d ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "");


/* ---- building blocks: an HTML part and a text part side by side ---- */
type Part = [html: string, text: string];
const p = (s: string): Part => [`<p style="margin:0 0 14px">${esc(s)}</p>`, s];
const h1 = (s: string): Part => [`<h1 style="margin:0 0 12px;font-size:24px">${esc(s)}</h1>`, s];
const h = (s: string): Part => [`<h2 style="margin:22px 0 8px;font-size:18px">${esc(s)}</h2>`, `\n${s.toUpperCase()}`];
const button = (label: string, href: string): Part => [
  `<p style="margin:18px 0"><a href="${esc(href)}" style="display:inline-block;background:#d4f53c;color:#14130f;text-decoration:none;font-weight:600;padding:14px 24px;border-radius:999px">${esc(label)}</a></p>`,
  `${label}: ${href}`];
const table = (rows: [string, string, boolean?][]): Part => [
  `<table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 14px">${rows.map(([a, b, bold]) =>
    `<tr><td style="padding:6px 0;border-bottom:1px solid #e8e1d2">${bold ? `<b>${esc(a)}</b>` : esc(a)}</td><td style="padding:6px 0 6px 12px;border-bottom:1px solid #e8e1d2;text-align:right;white-space:nowrap">${bold ? `<b>${esc(b)}</b>` : esc(b)}</td></tr>`).join("")}</table>`,
  rows.map(([a, b]) => `${a}: ${b}`).join("\n")];
const list = (items: string[]): Part => [`<ul style="margin:0 0 14px;padding-left:20px">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`, items.map((i) => `- ${i}`).join("\n")];

function mail(say: SayMail, to: string, subject: string, parts: Part[], key?: string): Mail {
  const foot: Part[] = [p(say("foot")), p(say("footAsk"))];
  const html = `<!doctype html><html><body style="margin:0;background:#f6f1e7;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#14130f">
<div style="max-width:560px;margin:0 auto;padding:24px 16px"><div style="background:#ffffff;border-radius:20px;padding:24px">
${parts.map((x) => x[0]).join("\n")}</div><div style="padding:16px 8px;color:#6b665c;font-size:14px">${foot.map((x) => x[0]).join("")}</div></div></body></html>`;
  const text = [...parts, ...foot].map((x) => x[1]).join("\n\n");
  return { to, subject, html, text, key };
}

const priceRows = (lines: Line[], total: number, say: SayMail): [string, string, boolean?][] =>
  [...lines.map((l): [string, string] => [l.sub ? `${l.label} (${l.sub})` : l.label, formatMoney(l.amount)]), [say("total"), formatMoney(total), true]];

/** Sent when a booking is saved: the code, what was booked, what to pay and how, and the My booking link. */
export function bookingEmail(m: BookingMail, say: SayMail): Mail {
  const card = m.method === "payhere", rest = m.total - m.due, due = formatMoney(m.due);
  const parts: Part[] = [
    h1(say("bookingHi", { name: first(m.name, say), ref: m.ref })),
    p(m.date ? say("titleDate", { title: m.title, kind: m.kind, date: longDate(m.date) }) : m.title),
    list(m.summary),
    h(say("price")), table(priceRows(m.lines, m.total, say)),
    h(say(card ? "payCard" : "payBank")),
    p(m.payInFull ? say("payFull", { due }) : say("payDeposit", { due, rest: formatMoney(rest) })),
  ];
  if (card) {
    parts.push(p(say("cardRetry")));
    if (m.payLink) parts.push(button(say("payButton", { due }), m.payLink));
  } else {
    parts.push(table(m.bank.rows.map(([a, b]): [string, string] => [a, b])), p(say("payRef", { ref: m.ref })));
    if (m.bank.sample) parts.push(p(m.bank.note ?? say("bankSample")));
  }
  if (m.ownHotels) parts.push(h(say("hotels")), p(say("hotelsText")));
  if (m.request) parts.push(p(say("yourRequest", { text: m.request })), p(say("requestReply")));
  parts.push(h(say("myBooking")), p(say("myBookingText")), button(say("openBooking"), m.myBooking),
    p(say("openWithCode", { ref: m.ref })),
    p(say("crewWhatsApp")));
  return mail(say, m.to, say("bookingSubject", { ref: m.ref, title: m.title }), parts, `booking-${m.ref}`);
}

/** Sent once when a card payment is confirmed by PayHere. */
export function receiptEmail(m: ReceiptMail, say: SayMail): Mail {
  const rest = m.total - m.paid;
  return mail(say, m.to, say("receiptSubject", { ref: m.ref }), [
    h1(say("receiptHi", { name: first(m.name, say) })),
    p(say("receiptFor", { title: m.title })),
    table([[say("bookingCode"), m.ref], [say("paidCard"), formatMoney(m.paid), true], ...(rest > 0 ? [[say("leftToPay"), formatMoney(rest)] as [string, string]] : []), [say("cardNumber"), m.providerRef]]),
    p(say(rest > 0 ? "restLater" : "paidFull")),
    button(say("openBooking"), m.myBooking),
  ], `receipt-${m.ref}-${m.providerRef}`);
}

/** "Send me this plan": the trip, every price and a link that opens this exact plan. Sent once; no sign-up. */
export function planEmail(m: PlanMail, say: SayMail): Mail {
  return mail(say, m.to, say("planSubject", { title: m.title }), [
    h1(say("planHi", { title: m.title })),
    list(m.summary),
    h(say("price")), table(priceRows(m.lines, m.total, say)),
    p(say("planHeld", { date: m.heldUntil })),
    ...(m.sample ? [p(say("planSample"))] : []),
    p(say("planLink")),
    button(say("openPlan"), m.planLink),
    button(say("bookTrip"), m.bookLink),
    p(say("planOnce")),
  ]);
}

export type RequestMail = { to: string; name: string; ref: string; title: string; wa: string; email: string; request: string };
/** To our crew: a guest asked for something we don't offer yet, with their booking (Dulan, 2026-12-06). */
export function requestEmail(m: RequestMail, say: SayMail): Mail {
  return mail(say, m.to, say("requestSubject", { ref: m.ref, name: m.name }), [
    h1(say("requestHi", { name: m.name })),
    p(m.request),
    list([say("requestBooking", { ref: m.ref, title: m.title }), say("requestContacts", { wa: m.wa, email: m.email })]),
    p(say("requestTodo")),
  ], `request-${m.ref}`);
}

export type CallbackMail = { to: string; name: string; phone: string; bestTime: string | null; id: number };
/** To our crew: a guest asked to be phoned ("Call me back"). */
export function callbackEmail(m: CallbackMail, say: SayMail): Mail {
  return mail(say, m.to, say("callSubject", { name: m.name, phone: m.phone }), [
    h1(say("callHi", { name: m.name })),
    list([say("callPhone", { phone: m.phone }), say("callBest", { time: m.bestTime || say("callAnyTime") })]),
    p(say("callRequest", { id: m.id })),
  ]);
}
