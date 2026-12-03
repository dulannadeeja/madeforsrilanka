import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page not found · MadeForSriLanka", robots: { index: false } };

/** 404 (mockup lost()): Kotiya looked everywhere. */
export default function NotFound() {
  const link = "inline-flex min-h-[44px] items-center px-2 font-medium underline";
  return (
    <section className="mx-auto grid max-w-[640px] justify-items-center gap-4 px-4 pb-24 pt-12 text-center">
      <Image src="/img/kotiya.svg" alt="Kotiya looking lost" width={120} height={120} className="-rotate-6" priority />
      <p className="text-small font-semibold text-mute">Error 404 · page not found</p>
      <h1 className="text-[clamp(32px,5vw,52px)] font-medium leading-tight tracking-tight">This page wandered off into Yala.</h1>
      <p className="text-lead text-mute">Kotiya looked everywhere and couldn&apos;t find it. The link may be old, or there may be a small typo in the address.</p>
      <div className="grid w-full gap-2 sm:flex sm:w-auto sm:justify-center">
        <ButtonLink href="/" large chevron>Go to the home page</ButtonLink>
        <ButtonLink href="/plan" variant="outline" large>Plan my trip with Kotiya</ButtonLink>
      </div>
      <nav aria-label="Popular pages" className="flex flex-wrap justify-center">
        <Link href="/trips" className={link}>Ready trips</Link><Link href="/things-to-do" className={link}>Things to do</Link>
        <Link href="/before-you-go" className={link}>Before you go</Link><Link href="/crew" className={link}>Our crew</Link>
      </nav>
      <p className="text-[15px] text-mute">Still stuck? Use &ldquo;Talk to us&rdquo;. We answer 7am–10pm.</p>
    </section>
  );
}
