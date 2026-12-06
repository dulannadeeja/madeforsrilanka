import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getHireData } from "@/lib/data/fleet";
import { costModelOn, get, hireDayRate } from "@/lib/pricing";
import { HirePlanner } from "@/components/hire/HirePlanner";
import { Icon } from "@/components/ui/Icon";
import { Money } from "@/components/ui/Money";
import { canonical } from "@/lib/seo/site-map";

export const revalidate = 86400;
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Hire");
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: canonical("/car-hire") };
}

/** Hire a car and driver-guide by the day (step 5 part 4). */
export default async function Page() {
  const t = await getTranslations("Hire");
  const data = await getHireData(), from = Math.min(...data.vehicles.map((v) => hireDayRate(v, data.settings)));
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-28 pt-6">
      <h1 className="text-[clamp(36px,4.6vw,60px)] font-medium leading-[1] tracking-[-0.03em]">{t("title")}</h1>
      <p className="mt-2 max-w-[60ch] text-lead text-mute">{t("lead")}</p>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-small">
        <li className="flex items-center gap-1.5"><Icon name="car" size={16} />{t.rich("from", { money: () => <Money usd={from} /> })}</li>
        {!costModelOn(data.settings) && <li className="flex items-center gap-1.5"><Icon name="tick" size={16} />{t("kmDay", { km: get(data.settings, "hire.km_included_per_day") })}</li>}
        <li className="flex items-center gap-1.5"><Icon name="tick" size={16} />{t("tolls")}</li>
        <li className="flex items-center gap-1.5"><Icon name="pin" size={16} />{t("ownHotels")}</li>
      </ul>
      <div className="mt-6"><HirePlanner data={data} /></div>
    </div>
  );
}
