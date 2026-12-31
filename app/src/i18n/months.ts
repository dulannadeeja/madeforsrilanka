import { useTranslations } from "next-intl";
import { monthSpan } from "@/lib/seasons";

/** Month ids in order (0 = January). Month names live in messages/<language>.json ("Months"). */
export const MONTH_IDS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"] as const;

/** Month names in the visitor's language: long ("January") and short ("Jan"). Month numbers are 0–11. */
export function useMonths() {
  const t = useTranslations("Months");
  return { long: (m: number) => t(`long.${MONTH_IDS[m]}`), short: (m: number) => t(`short.${MONTH_IDS[m]}`) };
}

/**
 * A trip's "Best months" as words (calculated months, Dulan 2026-12-31): "Dec–Mar", "All year" (null), "" (none, or a
 * trip kept in this browser before the months were calculated: undefined).
 */
export function useBestMonths() {
  const months = useMonths(), t = useTranslations("Fit");
  return (best: readonly number[] | null | undefined) => (best === undefined ? "" : best === null ? t("allYear") : best.length ? monthSpan(best, months.short) : "");
}
