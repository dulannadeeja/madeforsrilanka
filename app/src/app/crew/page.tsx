import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getFleet } from "@/lib/data/fleet";
import { GuideCard, CarCard } from "@/components/crew/FleetCards";
import { ButtonLink } from "@/components/ui/Button";
import { Money } from "@/components/ui/Money";
import { canonical } from "@/lib/seo/site-map";

export const revalidate = 86400;
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Crew");
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: canonical("/crew") };
}

/** Our crew (mockup crewPage; hire-fleet-plan.md, Dulan 2026-12-01). Sample cards until real photos and each driver-guide's written OK arrive. */
export default async function Page() {
  const { cars, guides } = await getFleet(), t = await getTranslations("Crew");
  const from = cars.find((c) => !c.onRequest && c.dayRateUsd != null)?.dayRateUsd;
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-6">
      <h1 className="text-[clamp(36px,4.6vw,60px)] font-medium leading-[1] tracking-[-0.03em]">{t("title")}</h1>
      <p className="mt-2 max-w-[60ch] text-lead text-mute">{t("lead")}</p>
      <h2 className="mt-10 text-[30px] font-medium tracking-tight">{t("guides")}</h2>
      <p className="mt-1 max-w-[62ch] text-mute">{t("guidesNote")}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{guides.map((g) => <GuideCard key={g.id} g={g} />)}</div>
      <h2 className="mt-12 text-[30px] font-medium tracking-tight">{t("cars")}</h2>
      <p className="mt-1 text-mute">{t("carsNote")}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cars.map((c) => <CarCard key={c.id} c={c} />)}</div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-lime p-5">
        <p><b className="block text-lead">{t("own")}</b>{from ? t.rich("hireFrom", { money: () => <Money usd={from} /> }) : t("hire")}</p>
        <ButtonLink href="/car-hire" variant="ink" large chevron>{t("hireBtn")}</ButtonLink>
      </div>
      <h2 className="mt-12 text-[30px] font-medium tracking-tight">{t("planners")}</h2>
      <p className="mt-1 text-mute">{t("plannersLine")} <Link href="/#crew" className="tap underline">{t("readMore")}</Link>.</p>
    </div>
  );
}
