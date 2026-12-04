import { createTranslator } from "next-intl";
import en from "../../messages/en.json";
import { formatMoney } from "@/lib/pricing/currency";

/**
 * Words that are saved (with a booking) or built in src/lib are kept as phrases: a key in messages/<language>.json plus values.
 * They become words only when shown, in the viewer's language (decisions.md 2026-12-04: "change with the viewer").
 * Values: plain text (names from the content, which stay as they are), numbers, US dollars, dates, or another phrase.
 */
export type PhraseKey = `Quote.${keyof typeof en.Quote}` | `Lines.${keyof typeof en.Lines}` | `Levels.${keyof typeof en.Levels}`;
export type Value = string | number | { usd: number } | { date: string } | Phrase;
export type Phrase = { k: PhraseKey; v?: Record<string, Value> };
/** Saved words: a phrase, or plain English text from a booking saved before phrases. */
export type Text = string | Phrase;

export const P = (k: PhraseKey, v?: Record<string, Value>): Phrase => (v ? { k, v } : { k });

type T = (key: string, values?: Record<string, string | number>) => string;
export type Render = (x: Text) => string;

const shortDate = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });

/** Words for a phrase. `money` formats dollar values: US dollars by default (Book, My booking, emails), the visitor's currency on trip pages. */
export function render(x: Text, t: T, money: (usd: number) => string = formatMoney): string {
  if (typeof x === "string") return x;
  const v: Record<string, string | number> = {};
  for (const [n, y] of Object.entries(x.v ?? {})) v[n] = typeof y !== "object" ? y : "usd" in y ? money(y.usd) : "date" in y ? shortDate(y.date) : render(y, t, money);
  return t(x.k, v);
}

/** English words, for emails sent after the page has answered, and for tests. */
export function renderEn(): Render {
  const t = createTranslator({ locale: "en", messages: en }) as unknown as T;
  return (x) => render(x, t);
}
