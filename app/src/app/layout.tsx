import type { Metadata } from "next";
import { Onest, Noto_Sans_Sinhala } from "next/font/google";
import "./globals.css";

const onest = Onest({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--font-onest", display: "swap" });
const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], weight: ["500"], variable: "--font-noto-sinhala", display: "swap" });

export const metadata: Metadata = {
  title: "MadeForSriLanka · Private Sri Lanka tours with a driver-guide",
  description:
    "Private Sri Lanka tours with your own driver-guide. 7, 10, 14 and 21-day itineraries with real prices. Change hotels, nights and stops yourself.",
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${onest.variable} ${sinhala.variable}`}>
      <body>{children}</body>
    </html>
  );
}
