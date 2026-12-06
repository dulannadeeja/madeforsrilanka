import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getCatalog } from "@/lib/data/catalog";
import { get } from "@/lib/pricing";
import { TERMS_VERSION } from "@/lib/booking/terms";
import { canonical } from "@/lib/seo/site-map";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Terms");
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: canonical("/terms") };
}

const S = [["who", ["who1", "who2"]], ["paying", ["pay1", "pay2", "pay3", "pay4", "pay5"]], ["youCancel", ["youCancel1", "youCancel2", "youCancel3", "youCancel4", "youCancel5", "youCancel6"]], ["weCancel", ["weCancel1"]], ["refunds", ["refund1"]], ["dates", ["date1", "date2"]], ["hotels", ["hotel1", "hotel2", "hotel3"]], ["during", ["during1", "during2", "during3"]], ["rises", ["rise1"]], ["insurance", ["ins1"]], ["details", ["detail1", "detail2"]]] as const;
export const revalidate = 86400;

/**
 * Booking terms (decisions.md: payment, cancellation, refunds, date change, hotels, fair use, price rises, insurance, data retention).
 * Drafted by Claude from the decided rules (Dulan, 2026-12-02: "I draft, owner reads"). Only decided rules go here.
 * Change a rule in ../../../../decisions.md first, then here and in the short list on /book. A new version changes TERMS_VERSION.
 */
export default async function Page() {
  const { settings } = await getCatalog();
  const dep = get(settings, "booking.deposit_percent");
  const t = await getTranslations("Terms");
  return (
    <div className="mx-auto max-w-[760px] px-4 pb-24 pt-6">
      <h1 className="text-[clamp(36px,4.6vw,60px)] font-medium leading-[1] tracking-[-0.03em]">{t("title")}</h1>
      <p className="mt-2 text-lead text-mute">{t("lead")}</p>
      <div className="mt-6 grid gap-4">
        {S.map(([h, items]) => (
          <section key={h} className="rounded-[24px] bg-card p-5">
            <h2 className="text-[22px] font-medium tracking-tight">{t(`h.${h}`)}</h2>
            <div className="mt-2 grid gap-2">{items.map((i) => <p key={i}>{t(`p.${i}`, { dep })}</p>)}</div>
          </section>
        ))}
      </div>
      <p className="mt-6 text-small text-mute">{t.rich("foot", { v: TERMS_VERSION, safety: (x) => <Link href="/safety" className="tap underline">{x}</Link> })}</p>
    </div>
  );
}
