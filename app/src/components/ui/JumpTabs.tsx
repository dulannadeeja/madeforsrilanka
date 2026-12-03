"use client";
import { useTranslations } from "next-intl";
/** Sticky tabs that jump to sections on the page (e.g. Overview · Days · Hotels & prices · Good to know). */
export function JumpTabs({ tabs, top = 72 }: { tabs: { id: string; label: string; alt?: string }[]; top?: number }) {
  const t = useTranslations("UI");
  const go = (id: string, alt?: string) => {
    let el = document.getElementById(id);
    if (alt && (!el || !el.offsetParent)) el = document.getElementById(alt); // the section is hidden at this width (e.g. phones)
    if (!el) return;
    const bar = (document.getElementById("jumptabs")?.offsetHeight ?? 0) + top + 12;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - bar, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <nav id="jumptabs" aria-label={t("onThisPage")} className="sticky z-20 border-b border-line bg-page" style={{ top }}>
      <div className="mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-4 py-1.5 [scrollbar-width:none]">
        {tabs.map((x) => (
          <button key={x.id} type="button" onClick={() => go(x.id, x.alt)} className="min-h-[44px] shrink-0 rounded-full px-3 text-[15px] font-semibold hover:bg-tint">{x.label}</button>
        ))}
      </div>
    </nav>
  );
}
