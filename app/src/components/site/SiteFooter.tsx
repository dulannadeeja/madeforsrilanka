import Link from "next/link";
import { TalkStrip } from "./TalkToUs";

/** Lime footer with rounded top (DESIGN.md), after the "Prefer to talk?" strip. Licence and company numbers only once they are real. */
export function SiteFooter() {
  const col = (title: string, links: [string, string][]) => (
    <div><h3 className="mb-2 font-semibold">{title}</h3><ul className="grid">{links.map(([t, h]) => <li key={h}><Link href={h} className="flex min-h-[44px] items-center">{t}</Link></li>)}</ul></div>
  );
  return (
    <>
      <TalkStrip />
      <footer className="mt-0 rounded-t-[28px] bg-lime pb-[calc(28px+env(safe-area-inset-bottom,0px))] pt-14">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-8 px-4 md:grid-cols-4">
          {col("Trips", [["All ready trips", "/trips"], ["Plan with Kotiya", "/plan"], ["Car + driver-guide by the day", "/car-hire"]])}
          {col("Explore", [["Things to do", "/things-to-do"], ["Places to visit", "/places"], ["Before you go", "/before-you-go"]])}
          {col("About", [["Our crew", "/crew"], ["Safety and what if", "/safety"], ["My booking", "/my-booking"], ["Booking terms", "/terms"]])}
          <div><p className="font-semibold">MadeForSriLanka</p><p className="mt-2 text-small">Private Sri Lanka trips with a local driver-guide. Based near Galle and Elpitiya.</p></div>
        </div>
      </footer>
    </>
  );
}
