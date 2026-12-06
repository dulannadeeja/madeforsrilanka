import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getThings } from "@/lib/data/things";
import { BasketView } from "@/components/basket/BasketView";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Basket");
  return { title: t("metaTitle"), robots: { index: false } };
}
export const revalidate = 86400;

/** The basket (decisions.md 2026-11-29 and 2026-12-03, step 1 of 3): what the visitor picked, priced on the server. Kept in this browser only. */
export default async function Page() {
  const [d, t] = await Promise.all([getThings(), getTranslations("Basket")]), names = Object.fromEntries(d.things.map((x) => [x.id, x.name]));
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-6">
      <h1 className="mb-5 text-[clamp(34px,4.6vw,52px)] font-medium tracking-tight">{t("heading")}</h1>
      <BasketView names={names} />
    </div>
  );
}
