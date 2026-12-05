import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AskButton } from "@/components/site/AskButton";
import { ButtonLink } from "@/components/ui/Button";
import { canonical } from "@/lib/seo/site-map";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Safety");
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: canonical("/safety") };
}

const S = [["car", ["car1", "car2", "car3", "car4", "car5"]], ["children", ["children1", "children2", "children3"]], ["sites", ["sites1", "sites2", "sites3"]], ["wrong", ["wrong1", "wrong2", "wrong3", "wrong4", "wrong5"]], ["alone", ["alone1", "alone2", "alone3", "alone4"]], ["yours", ["yours1", "yours2"]]] as const;

/** Safety and what if (mockup safety(); driving rule decisions.md 2026-12-01). No licence or insurance numbers until the owner confirms them. */
export default async function Page() {
  const t = await getTranslations("Safety");
  return (
    <div className="mx-auto max-w-[960px] px-4 pb-24 pt-6">
      <h1 className="text-[clamp(36px,4.6vw,60px)] font-medium leading-[1] tracking-[-0.03em]">{t("title")}</h1>
      <p className="mt-2 text-lead text-mute">{t("lead")}</p>
      <div className="mt-5 grid gap-2.5 md:grid-cols-2 md:gap-4">
        {S.map(([h, items]) => (
          <section key={h} className="rounded-[20px] bg-card px-4 py-3.5 md:rounded-[24px] md:p-5">
            <h2 className="text-[17px] font-semibold tracking-[-0.01em] md:text-[20px] md:font-medium">{t(`h.${h}`)}</h2>
            <ul className="mt-2 grid list-disc gap-1 pl-5 text-[14.5px] leading-snug md:text-base">{items.map((i) => <li key={i}>{t(`p.${i}`)}</li>)}</ul>
          </section>
        ))}
      </div>
      <p className="mt-4 text-small text-mute">{t("licence")}</p>
      <div className="mt-4 flex flex-wrap gap-3"><AskButton variant="ink">{t("ask")}</AskButton><ButtonLink href="/trips" variant="outline" large chevron>{t("seeTrips")}</ButtonLink></div>
    </div>
  );
}
