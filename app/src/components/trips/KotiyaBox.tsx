import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";

/** "Not sure which trip? Plan with Kotiya" (easy-plan: Kotiya is the main help to choose). */
export function KotiyaBox() {
  return (
    <div className="my-4 flex flex-wrap items-center gap-3.5 rounded-[24px] bg-[color-mix(in_srgb,var(--color-lime)_35%,var(--color-card))] p-4">
      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white"><Image src="/img/kotiya-head.svg" alt="" width={48} height={48} /></span>
      <div className="grid flex-[1_1_220px] gap-0.5"><b className="text-[19px] font-semibold">Not sure which trip?</b><span>Kotiya asks a few simple questions and shows the trips that fit you.</span></div>
      <ButtonLink href="/plan" large chevron>Plan with Kotiya</ButtonLink>
    </div>
  );
}
