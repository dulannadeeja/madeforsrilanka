import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getThings } from "@/lib/data/things";
import { PlaceTiles } from "@/components/things/PlaceTiles";
import { Icon } from "@/components/ui/Icon";
import { canonical } from "@/lib/seo/site-map";

export const revalidate = 86400;
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Places");
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: canonical("/places") };
}

/** Places to visit (mockup places(), step 5 part 3): main stops, then famous sights. */
export default async function Page() {
  const d = await getThings(), t = await getTranslations("Places");
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-4">
      <Link href="/things-to-do" className="inline-flex min-h-[44px] items-center gap-1 font-medium"><Icon name="back" size={18} /> {t("back")}</Link>
      <h1 className="mt-1 text-[clamp(32px,6vw,52px)] font-medium leading-[1] tracking-[-0.03em]">{t("title")}</h1>
      <p className="mt-2 max-w-[62ch] text-[17px] text-mute">{t("lead")}</p>
      <h2 className="mb-2.5 mt-[34px] text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">{t("main")}</h2>
      <PlaceTiles list={d.pages.filter((p) => !p.parentId).map((p) => d.card(p.id))} />
      <h2 className="mb-2.5 mt-[34px] text-[19px] font-medium leading-tight tracking-[-0.015em] sm:text-[22px]">{t("famous")}</h2>
      <PlaceTiles list={d.pages.filter((p) => p.parentId).map((p) => d.card(p.id))} />
    </div>
  );
}
