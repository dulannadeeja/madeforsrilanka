"use server";
import { after } from "next/server";
import { priceBasket, type PricedBasket } from "./price";
import { parseBasket } from "./types";
import { basketBooking } from "./checkout";
import { bookingOpen } from "@/lib/booking/open";
import { clean, nextPage, readGuest, saveBooking } from "@/lib/booking/guest";
import { baseUrl, sendBookingEmail } from "@/lib/email/booking-mails";
import { sayErrors } from "@/i18n/say-server";

/** Price the visitor's basket. The input comes from the browser, so it is checked again here. */
export async function priceBasketAction(raw: unknown): Promise<PricedBasket> {
  return priceBasket(parseBasket(raw));
}

/** `price`: the new total when the price changed while the guest was paying; the page prices the basket again. */
export type CheckoutState = { error?: string; field?: string; go?: string; price?: number } | null;

/**
 * Basket checkout: one booking, one payment. Returns where to go next (not a redirect),
 * so the browser can empty the basket first, only once the booking is saved.
 */
export async function checkoutBasket(_: CheckoutState, f: FormData): Promise<CheckoutState> {
  const say = await sayErrors();
  if (!bookingOpen()) return { error: say("bookingSoon") };
  const r = await basketBooking(clean(f.get("basket"), 8000), f, say);
  if ("error" in r) return r;
  const g = readGuest(f, say);
  if ("error" in g) return g;
  const { ref, token } = await saveBooking(g, r.booking);
  const base = await baseUrl();
  after(() => sendBookingEmail(ref, base)); // after the guest is on their way: a slow email never holds up the booking
  return { go: nextPage(g, ref, token) };
}
