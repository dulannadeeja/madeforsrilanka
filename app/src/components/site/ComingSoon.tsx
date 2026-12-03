import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";
import { TalkStrip } from "@/components/site/TalkToUs";

/** Temporary page for a link whose page comes in a later part of step 5 (app/PLAN.md). Not indexed. */
export async function ComingSoon({ title, line }: { title: string; line: string }) {
  const t = await getTranslations("ComingSoon");
  return (
    <div className="mx-auto max-w-[720px] px-4 py-16 text-center">
      <h1 className="text-[clamp(32px,5vw,52px)] font-medium leading-[1.05] tracking-[-0.03em]">{title}</h1>
      <p className="mt-3 text-lead text-mute">{line}</p>
      <p className="mt-2 text-mute">{t("building")}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3"><ButtonLink href="/trips" variant="outline" chevron>{t("trips")}</ButtonLink></div>
      <div className="mt-10"><TalkStrip /></div>
    </div>
  );
}
