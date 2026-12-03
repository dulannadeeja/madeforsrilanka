import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { FooterTalk, TalkStrip } from "./TalkToUs";

/**
 * Lime footer with rounded top (mockup footer.f): four link columns, the big wordmark, then the copyright line.
 * Licence and company numbers only once they are real. No homestay page yet, and no Instagram or TikTok until the owner gives the accounts, so no links to them.
 */
export async function SiteFooter() {
  const t = await getTranslations("Footer");
  const col = (title: string, links: [string, string][]) => (
    <div><h3 className="mb-1.5 text-[15px] font-medium">{title}</h3><ul className="grid">{links.map(([t, h]) => <li key={t}><Link href={h} className="flex min-h-[44px] items-center text-[15px]">{t}</Link></li>)}</ul></div>
  );
  return (
    <>
      <TalkStrip />
      <footer className="overflow-hidden rounded-t-[28px] bg-lime pb-[calc(28px+env(safe-area-inset-bottom,0px))] pt-14">
        <div className="mx-auto max-w-[1280px] px-4">
          <div className="grid grid-cols-2 gap-7 md:grid-cols-4">
            {col(t("trips"), [[t("readyTrips"), "/trips"], [t("things"), "/things-to-do"], [t("plan"), "/plan"], [t("hire"), "/car-hire"]])}
            {col(t("beforeYouGo"), [[t("guides"), "/before-you-go"], [t("faq"), "/#basics"], [t("places"), "/places"], [t("safety"), "/safety"]])}
            {col(t("about"), [[t("crew"), "/crew"], [t("myBooking"), "/my-booking"], [t("terms"), "/terms"], [t("privacy"), "/privacy"]])}
            <FooterTalk />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/wordmark-big.svg" alt="MadeForSriLanka" className="mb-[26px] mt-16 block h-auto w-full" />
          <p className="border-t border-ink/15 pt-3.5 text-[14px]">{t("copyright")}</p>
        </div>
      </footer>
    </>
  );
}
