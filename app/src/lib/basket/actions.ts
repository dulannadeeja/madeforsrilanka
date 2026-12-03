"use server";
import { after } from "next/server";
import { priceBasket, type PricedBasket } from "./price";
import { parseBasket } from "./types";
import { basketBooking } from "./checkout";
import { bookingOpen } from "@/lib/booking/open";
import { clean, nextPage, readGuest, saveBooking } from "@/lib/booking/guest";
import { baseUrl, sendBookingEmail } from "@/lib/email/booking-mails";

/** Price the visitor's basket. The input comes from the browser, so it is checked again here. */
export async function priceBasketAction(raw: unknown): Promise<PricedBasket> {
  return priceBasket(parseBasket(raw));
}

export type CheckoutState = { error?: string; field?: string; go?: string } | null;

/**
 * Basket checkout: one booking, one payment. Returns where to go next (not a redirect),
 * so the browser can empty the basket first, only once the booking is saved.
 */
export async function checkoutBasket(_: CheckoutState, f: FormData): Promise<CheckoutState> {
  if (!bookingOpen()) return { error: "Online booking opens soon. Please talk to us on WhatsApp to book." };
  const r = await basketBooking(clean(f.get("basket"), 8000), f);
  if ("error" in r) return r;
  const g = readGuest(f);
  if ("error" in g) return g;
  const { ref, token } = await saveBooking(g, r.booking);
  const base = await baseUrl();
  after(() => sendBookingEmail(ref, base)); // after the guest is on their way: a slow email never holds up the booking
  return { go: nextPage(g, ref, token) };
}
