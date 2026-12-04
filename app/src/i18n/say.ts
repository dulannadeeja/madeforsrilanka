import { createTranslator } from "next-intl";
import en from "../../messages/en.json";

/**
 * Text made in src/lib (form errors, booking rules) comes from messages/<language>.json too.
 * Code in src/lib takes a `say` function, so it works on a page (in the visitor's language) and in tests (English).
 */
export type Say<K extends string> = (key: K, values?: Record<string, string | number>) => string;
export type SayError = Say<keyof typeof en.Errors>;
export type SayRule = Say<keyof typeof en.Rules>;
export type SayDrive = Say<keyof typeof en.Drive>;
export type SayInTrip = Say<keyof typeof en.InTrip>;
export type SayMail = Say<keyof typeof en.Mail>;

/** English text for one part of en.json: for tests, and for emails sent after the page has answered. Pages use getTranslations / useTranslations. */
export function sayEn<N extends keyof typeof en>(ns: N): Say<keyof (typeof en)[N] & string> {
  const t = createTranslator({ locale: "en", messages: en, namespace: ns });
  return (k, v) => (t as unknown as (k: string, v?: Record<string, string | number>) => string)(k, v);
}
