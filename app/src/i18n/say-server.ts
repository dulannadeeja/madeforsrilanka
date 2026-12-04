import "server-only";
import { getTranslations } from "next-intl/server";
import type { SayError } from "./say";
import { render, type Render } from "./phrase";

/** Form errors in the visitor's language, for server actions. */
export async function sayErrors(): Promise<SayError> {
  const t = await getTranslations("Errors");
  return (k, v) => t(k, v);
}

/** Phrases into words on a server page, in the visitor's language. */
export async function getRender(): Promise<Render> {
  const t = (await getTranslations()) as unknown as (k: string, v?: Record<string, string | number>) => string;
  return (x) => render(x, t);
}
