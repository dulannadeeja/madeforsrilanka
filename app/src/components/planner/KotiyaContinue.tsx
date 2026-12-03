"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { nextStep, stepNumber } from "@/lib/planner";
import { useKotiya } from "@/lib/useKotiya";

/** "Continue planning · 3 of 8": a corner button on every other page once a guest has started with Kotiya (kotiya-plan.md §6). */
export function KotiyaContinue() {
  const { answers } = useKotiya(), path = usePathname(), tp = useTranslations("Plan");
  if (answers.who === undefined || path === "/plan") return null;
  const nx = nextStep(answers);
  return (
    <Link href="/plan" className="fixed bottom-[calc(18px+env(safe-area-inset-bottom,0px))] left-4 z-30 flex min-h-14 items-center gap-2 rounded-full bg-lime py-1.5 pl-1.5 pr-4 font-semibold shadow-[0_14px_30px_rgba(20,20,15,.2)] in-data-[bar]:bottom-[calc(96px+env(safe-area-inset-bottom,0px))] lg:in-data-[bar]:bottom-[calc(18px+env(safe-area-inset-bottom,0px))] in-data-[barall]:bottom-[calc(96px+env(safe-area-inset-bottom,0px))] print:hidden">
      <span className="grid size-[44px] place-items-center rounded-full bg-white"><Image src="/img/kotiya-head.svg" alt="" width={34} height={34} /></span>
      <span className="max-sm:sr-only">{nx ? tp("continuePlanning", { num: stepNumber(answers)[0], of: stepNumber(answers)[1] }) : tp("ready")}</span>
    </Link>
  );
}
