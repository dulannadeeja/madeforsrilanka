import Image from "next/image";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/Button";

/** "Not sure which trip? Plan with Kotiya" (easy-plan: Kotiya is the main help to choose). */
export function KotiyaBox() {
  const t = useTranslations("KotiyaBox");
  return (
    <div className="my-4 flex flex-wrap items-center gap-3.5 rounded-[24px] bg-[color-mix(in_srgb,var(--color-lime)_35%,var(--color-card))] p-4">
      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white"><Image src="/img/kotiya-head.svg" alt="" width={48} height={48} /></span>
      <div className="grid flex-[1_1_220px] gap-0.5"><b className="text-[19px] font-semibold">{t("title")}</b><span>{t("text")}</span></div>
      <ButtonLink href="/plan" large chevron>{t("button")}</ButtonLink>
    </div>
  );
}
