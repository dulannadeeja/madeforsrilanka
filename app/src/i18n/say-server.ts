import "server-only";
import { getTranslations } from "next-intl/server";
import type { SayError, SayMail } from "./say";
import { render, type Render } from "./phrase";

/** Form errors in the visitor's language, for server actions. */
export async function sayErrors(): Promise<SayError> {
  const t = await getTranslations("Errors");
  return (k, v) => t(k, v);
}

/** Email words in the visitor's language, for an email sent while the page answers ("Send me this plan"). */
export async function sayMail(): Promise<SayMail> {
  const t = await getTranslations("Mail");
  return (k, v) => t(k, v);
}

/** Phrases into words on a server page, in the visitor's language. */
export async function getRender(): Promise<Render> {
  const t = (await getTranslations()) as unknown as (k: string, v?: Record<string, string | number>) => string;
  return (x) => render(x, t);
}
