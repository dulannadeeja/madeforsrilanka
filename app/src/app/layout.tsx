import type { Metadata } from "next";
import { Onest, Noto_Sans_Sinhala } from "next/font/google";
import "./globals.css";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { TalkButton } from "@/components/site/TalkToUs";
import { KotiyaContinue } from "@/components/planner/KotiyaContinue";
import { StopsInit } from "@/components/site/StopsInit";
import { getDb } from "@/lib/data/db";
import { stopData } from "@/lib/trips/stops";

const onest = Onest({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--font-onest", display: "swap" });
const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], weight: ["500"], variable: "--font-noto-sinhala", display: "swap" });

/** The site's own address (links in Google and link previews). NEXT_PUBLIC_SITE_URL can override it, e.g. for a test site. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.madeforsrilanka.com";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Site");
  return { metadataBase: new URL(SITE_URL), title: t("title"), description: t("description"), icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" } };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Site"), getDb()]);
  return (
    <html lang={locale} className={`${onest.variable} ${sinhala.variable}`}>
      <body>
        <StopsInit data={stopData()} />
        <NextIntlClientProvider>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">{t("skip")}</a>
        <SiteHeader />
        <div id="main">{children}</div>
        <SiteFooter />
        <TalkButton />
        <KotiyaContinue />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
