/** Prices are charged in USD; these are display rates (samples until set). */
export const CURRENCIES = { USD: { sign: "USD ", rate: 1 }, EUR: { sign: "€", rate: 0.92 }, GBP: { sign: "£", rate: 0.79 }, AUD: { sign: "A$", rate: 1.52 } } as const;
export type Currency = keyof typeof CURRENCIES;
export const formatMoney = (usd: number, c: Currency = "USD") => CURRENCIES[c].sign + Math.round(usd * CURRENCIES[c].rate).toLocaleString("en-US");
