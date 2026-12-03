import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("NotFound"))("title"), robots: { index: false } };
}

/** 404 (mockup lost()): Kotiya looked everywhere. */
export default async function NotFound() {
  const t = await getTranslations("NotFound");
  const link = "inline-flex min-h-[44px] items-center px-2 font-medium underline";
  return (
    <section className="mx-auto grid max-w-[640px] justify-items-center gap-4 px-4 pb-24 pt-12 text-center">
      <Image src="/img/kotiya.svg" alt={t("kotiya")} width={120} height={120} className="-rotate-6" priority />
      <p className="text-small font-semibold text-mute">{t("kicker")}</p>
      <h1 className="text-[clamp(32px,5vw,52px)] font-medium leading-tight tracking-tight">{t("heading")}</h1>
      <p className="text-lead text-mute">{t("lead")}</p>
      <div className="grid w-full gap-2 sm:flex sm:w-auto sm:justify-center">
        <ButtonLink href="/" large chevron>{t("home")}</ButtonLink>
        <ButtonLink href="/plan" variant="outline" large>{t("plan")}</ButtonLink>
      </div>
      <nav aria-label={t("popular")} className="flex flex-wrap justify-center">
        <Link href="/trips" className={link}>{t("trips")}</Link><Link href="/things-to-do" className={link}>{t("things")}</Link>
        <Link href="/before-you-go" className={link}>{t("beforeYouGo")}</Link><Link href="/crew" className={link}>{t("crew")}</Link>
      </nav>
      <p className="text-[15px] text-mute">{t("stuck")}</p>
    </section>
  );
}
