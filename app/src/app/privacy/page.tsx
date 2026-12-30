import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { canonical } from "@/lib/seo/site-map";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Privacy");
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: canonical("/privacy") };
}

const S = [["who", ["who1", "who2", "who3"]], ["keep", ["keep1", "keep2", "keep3", "keep5", "keep4"]], ["card", ["card1"]], ["sees", ["sees1", "sees2", "sees3"]], ["howLong", ["howLong1", "howLong2", "howLong4", "howLong3"]], ["browser", ["browser1", "browser2"]], ["choices", ["choices1", "choices2"]]] as const;

/**
 * Privacy (decisions.md: privacy, data retention, cookie banner, analytics). Drafted by Claude from the decided rules and what the
 * site does today; the owner reads it before launch. Only decided rules and true facts go here. Change decisions.md first.
 * When analytics or the Meta pixel are added, the cookie banner and this page change together.
 */
export default async function Page() {
  const t = await getTranslations("Privacy");
  return (
    <div className="mx-auto max-w-[760px] px-4 pb-24 pt-6">
      <h1 className="text-[clamp(36px,4.6vw,60px)] font-medium leading-[1] tracking-[-0.03em]">{t("title")}</h1>
      <p className="mt-2 text-lead text-mute">{t("lead")}</p>
      <div className="mt-6 grid gap-4">
        {S.map(([h, items]) => (
          <section key={h} className="rounded-[24px] bg-card p-5">
            <h2 className="text-[22px] font-medium tracking-tight">{t(`h.${h}`)}</h2>
            <div className="mt-2 grid gap-2">{items.map((i) => <p key={i}>{t(`p.${i}`)}</p>)}</div>
          </section>
        ))}
      </div>
      <p className="mt-6 text-small text-mute">{t.rich("foot", { v: "2026-12-30", terms: (x) => <Link href="/terms" className="tap underline">{x}</Link> })}</p>
    </div>
  );
}
