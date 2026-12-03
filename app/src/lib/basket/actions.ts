"use server";
import { priceBasket, type PricedBasket } from "./price";
import { parseBasket } from "./types";

/** Price the visitor's basket. The input comes from the browser, so it is checked again here. */
export async function priceBasketAction(raw: unknown): Promise<PricedBasket> {
  return priceBasket(parseBasket(raw));
}
