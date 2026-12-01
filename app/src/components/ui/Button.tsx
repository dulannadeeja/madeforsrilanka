import Link from "next/link";
import { cx } from "./cx";
import { Icon } from "./Icon";

/** Pill buttons from DESIGN.md: lime (main action), ink (strong), outline. 46 px, or 54 px when large. */
type Variant = "lime" | "ink" | "outline";
const V: Record<Variant, string> = {
  lime: "bg-lime text-ink hover:brightness-95",
  ink: "bg-ink text-white hover:bg-black",
  outline: "bg-transparent text-ink shadow-[inset_0_0_0_1.5px_var(--color-ink)] hover:bg-tint",
};
type Common = { variant?: Variant; large?: boolean; chevron?: boolean; full?: boolean; className?: string; children: React.ReactNode };
const base = (v: Variant, large?: boolean, full?: boolean) =>
  cx("inline-flex items-center justify-center gap-1.5 rounded-full font-medium max-w-full text-center leading-tight min-[360px]:whitespace-nowrap transition",
    large ? "min-h-[54px] px-6 text-[17px]" : "min-h-[46px] px-5 text-base", full && "w-full", V[v]);

export function Button({ variant = "lime", large, chevron, full, className, children, ...rest }: Common & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cx(base(variant, large, full), className)} {...rest}>
      {children}{chevron && <Icon name="chev" size={16} />}
    </button>
  );
}

export function ButtonLink({ variant = "lime", large, chevron, full, className, children, href, ...rest }: Common & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link href={href} className={cx(base(variant, large, full), className)} {...rest}>
      {children}{chevron && <Icon name="chev" size={16} />}
    </Link>
  );
}
