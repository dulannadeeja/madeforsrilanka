import type { Metadata } from "next";
import { Onest, Noto_Sans_Sinhala } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { TalkButton } from "@/components/site/TalkToUs";
import { KotiyaContinue } from "@/components/planner/KotiyaContinue";

const onest = Onest({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--font-onest", display: "swap" });
const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], weight: ["500"], variable: "--font-noto-sinhala", display: "swap" });

/** The site's own address (links in Google and link previews). NEXT_PUBLIC_SITE_URL can override it, e.g. for a test site. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.madeforsrilanka.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "MadeForSriLanka · Private Sri Lanka tours with a driver-guide",
  description:
    "Private Sri Lanka tours with your own driver-guide. 7, 10, 14 and 21-day itineraries with real prices. Change hotels, nights and stops yourself.",
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${onest.variable} ${sinhala.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
        <SiteHeader />
        <div id="main">{children}</div>
        <SiteFooter />
        <TalkButton />
        <KotiyaContinue />
      </body>
    </html>
  );
}
