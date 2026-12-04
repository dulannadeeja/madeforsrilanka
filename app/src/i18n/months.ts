import { useTranslations } from "next-intl";

/** Month ids in order (0 = January). Month names live in messages/<language>.json ("Months"). */
export const MONTH_IDS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"] as const;

/** Month names in the visitor's language: long ("January") and short ("Jan"). Month numbers are 0–11. */
export function useMonths() {
  const t = useTranslations("Months");
  return { long: (m: number) => t(`long.${MONTH_IDS[m]}`), short: (m: number) => t(`short.${MONTH_IDS[m]}`) };
}
