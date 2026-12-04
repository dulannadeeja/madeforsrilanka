import "server-only";
import { getTranslations } from "next-intl/server";
import type { SayError } from "./say";

/** Form errors in the visitor's language, for server actions. */
export async function sayErrors(): Promise<SayError> {
  const t = await getTranslations("Errors");
  return (k, v) => t(k, v);
}
