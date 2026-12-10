"use client";
/**
 * Navigation — LOCKED (website/DESIGN.md). Computers: logo, page links, currency, Plan my trip, always visible.
 * Phones: logo + menu button; the menu card lists Trips ›, Things to do ›, How it works, Safety, Guides ›, Our crew, My booking,
 * then Plan my trip, Talk to us, EN/DE and the currency. Flat at the top; a floating bar after 24 px of scrolling.
 */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { cx } from "../ui/cx";
import { CurrencyPicker } from "./CurrencyPicker";
import { Icon } from "../ui/Icon";
import { ButtonLink } from "../ui/Button";
import { BasketLink } from "@/components/basket/BasketButtons";
import { AskButton } from "./AskButton";

/** Ready trips in the phone menu. Their plain names are in messages (Header.tripNames), the same as the database (Dulan, 2026-12-03). */
const MENU_TRIPS = ["the-classic", "deep-dive", "full-island", "grand-island"] as const;

function Row({ label, sub, items, open, onToggle }: { label: string; sub: string; items: [string, string][]; open: boolean; onToggle: () => void }) {
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-h-[52px] w-full items-center justify-between py-3.5 text-left">
        <span className="grid gap-1"><b className="text-[17px] font-normal">{label}</b><small className="text-[14px] text-mute">{sub}</small></span>
        <Icon name="chev" className={cx("transition", open && "rotate-90")} />
      </button>
      {open && <ul className="grid pb-2 pl-3">{items.map(([t, h]) => <li key={h + t}><Link href={h} className="flex min-h-[44px] items-center">{t}</Link></li>)}</ul>}
    </li>
  );
}

export function SiteHeader() {
  const t = useTranslations("Header");
  const TRIPS: [string, string][] = [
    ...MENU_TRIPS.map((slug): [string, string] => [t(`tripNames.${slug}`), `/trips/${slug}`]),
    [t("allTrips"), "/trips"], [t("kotiya"), "/plan"], [t("hire"), "/car-hire"],
  ];
  const TODO: [string, string][] = [[t("things"), "/things-to-do"], [t("places"), "/places"]];
  const GUIDES: [string, string][] = [[t("beforeYouGo"), "/#basics"], [t("safetyWhatIf"), "/safety"]];
  const [floating, setFloating] = useState(false);
  const [menu, setMenu] = useState(false);
  const [sub, setSub] = useState<string | null>(null);
  useEffect(() => {
    const f = () => setFloating(window.scrollY > 24);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [menu]);
  const link = "flex min-h-[44px] items-center rounded-full px-3 text-base hover:bg-tint";
  // Floating keeps the same height as flat (92 px phones, 74 px computers): a height change moved the page, which
  // flipped floating back and forth near 24 px (Dulan, 2026-12-10). Both paddings animate together, and the floating Plan button is 44 px
  // like the flat bar's buttons, so the height also stays the same while it moves.
  // Hides on phones and tablets while home "Plan your kind of trip" passes under it, from its top to its end (body[data-kguide], Dulan 2026-12-09).
  return (
    <header className="sticky top-0 z-40 px-0 pt-[env(safe-area-inset-top,0px)] transition-[transform,visibility] duration-300 motion-reduce:transition-none in-data-[kguide]:invisible in-data-[kguide]:-translate-y-[130%]">
      <div className={cx("mx-auto max-w-[1280px] px-4 transition-[padding] duration-300", floating ? "py-4 lg:py-1.5" : "py-6 lg:py-3.5")}>
        <div className={cx("flex items-center justify-between gap-3 rounded-[28px] transition-[color,background-color,box-shadow,padding,margin] duration-300 motion-reduce:transition-none", (floating || menu) && "bg-card py-2 pl-5 pr-2 shadow-[0_0_0_1px_var(--color-line),0_10px_30px_rgba(25,25,15,.08)] -mx-3")}>
          <Link href="/" aria-label={t("home")} className="flex min-h-[44px] items-center">
            <Image src="/logo.svg" alt="MadeForSriLanka" width={260} height={38} priority className={cx("h-[28px] w-auto transition-all lg:h-[38px]", floating && "h-[22px] lg:h-[38px]")} />
          </Link>
          <nav aria-label={t("main")} className="hidden items-center gap-1 lg:flex">
            <Link href="/trips" className={link}>{t("trips")}</Link>
            <Link href="/things-to-do" className={link}>{t("things")}</Link>
            <Link href="/#basics" className={link}>{t("beforeYouGo")}</Link>
            <Link href="/crew" className={link}>{t("crew")}</Link>
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden lg:block"><CurrencyPicker /></span>
            <BasketLink />
            {/* Computers: always. Phones: only after scrolling, and never while the menu is open (locked rule). */}
            <span className="hidden lg:block"><ButtonLink href="/plan" chevron>{t("plan")}</ButtonLink></span>
            {floating && !menu && <span className="flex lg:hidden"><ButtonLink href="/plan" chevron className="min-h-[44px]! px-4 text-[14px]">{t("plan")}</ButtonLink></span>}
            <button type="button" aria-expanded={menu} aria-controls="mmenu" aria-label={menu ? t("closeMenu") : t("openMenu")} onClick={() => setMenu(!menu)}
              className={cx("grid size-11 place-items-center rounded-full lg:hidden", menu && "bg-tint")}><Icon name={menu ? "close" : "menu"} size={22} /></button>
          </div>
        </div>
        {menu && (
          <>
            <div className="fixed inset-0 -z-10 bg-page/45 backdrop-blur-[14px] lg:hidden" onClick={() => setMenu(false)} aria-hidden />
            <div id="mmenu" className="mt-2 rounded-[28px] bg-card px-[18px] pb-[18px] pt-2 shadow-[0_0_0_1px_var(--color-line),0_20px_40px_rgba(25,25,15,.12)] lg:hidden" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setMenu(false); }}>
              <ul className="divide-y divide-line">
                <Row label={t("trips")} sub={t("tripsSub")} items={TRIPS} open={sub === "t"} onToggle={() => setSub(sub === "t" ? null : "t")} />
                <Row label={t("things")} sub={t("thingsSub")} items={TODO} open={sub === "d"} onToggle={() => setSub(sub === "d" ? null : "d")} />
                <li><Link href="/#how" className="flex min-h-[60px] items-center text-[17px]">{t("how")}</Link></li>
                <li><Link href="/safety" className="grid min-h-[52px] content-center gap-1 py-3.5"><b className="text-[17px] font-normal">{t("safety")}</b><small className="text-[14px] text-mute">{t("safetySub")}</small></Link></li>
                <Row label={t("guides")} sub={t("guidesSub")} items={GUIDES} open={sub === "g"} onToggle={() => setSub(sub === "g" ? null : "g")} />
                <li><Link href="/crew" className="grid min-h-[52px] content-center gap-1 py-3.5"><b className="text-[17px] font-normal">{t("crew")}</b><small className="text-[14px] text-mute">{t("crewSub")}</small></Link></li>
                <li><Link href="/my-booking" className="grid min-h-[52px] content-center gap-1 py-3.5"><b className="text-[17px] font-normal">{t("myBooking")}</b><small className="text-[14px] text-mute">{t("myBookingSub")}</small></Link></li>
              </ul>
              <div className="mt-3 grid gap-2">
                <ButtonLink href="/plan" large full chevron>{t("plan")}</ButtonLink>
                <AskButton large className="w-full">{t("whatsapp")}</AskButton>
                <div className="mt-1 flex items-center justify-between">
                  <span role="group" aria-label={t("language")} className="inline-flex rounded-full bg-tint p-1 text-[15px] font-medium">
                    <span className="grid min-h-[36px] place-items-center rounded-full bg-ink px-3.5 text-white">EN</span>
                    <span className="grid min-h-[36px] place-items-center px-3.5 text-mute" title={t("germanSoon")}>DE</span>
                  </span>
                  <CurrencyPicker className="bg-tint" />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
