"use client";
import { useTranslations } from "next-intl";
import { render, type Render } from "./phrase";

/** Phrases into words in a client component. `money` formats dollar values (e.g. the visitor's currency). */
export function useRender(money?: (usd: number) => string): Render {
  const t = useTranslations() as unknown as (k: string, v?: Record<string, string | number>) => string;
  return (x) => render(x, t, money);
}
