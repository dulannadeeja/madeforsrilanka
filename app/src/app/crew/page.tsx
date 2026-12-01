import type { Metadata } from "next";
import Link from "next/link";
import { getFleet } from "@/lib/data/fleet";
import { formatMoney } from "@/lib/pricing";
import { GuideCard, CarCard } from "@/components/crew/FleetCards";
import { ButtonLink } from "@/components/ui/Button";

export const revalidate = 300;
export const metadata: Metadata = { title: "Our crew, driver-guides and cars · MadeForSriLanka", description: "Meet our driver-guides and see our cars. Licensed, checked in person by our crew, and the same person drives and guides you the whole trip." };

/** Our crew (mockup crewPage; hire-fleet-plan.md, Dulan 2026-12-01). Sample cards until real photos and each driver-guide's written OK arrive. */
export default async function Page() {
  const { cars, guides } = await getFleet();
  const from = cars.find((c) => !c.onRequest && c.dayRateUsd != null)?.dayRateUsd;
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-6">
      <h1 className="text-[clamp(36px,4.6vw,60px)] font-medium leading-[1] tracking-[-0.03em]">Our crew</h1>
      <p className="mt-2 max-w-[60ch] text-lead text-mute">Three island insiders plan your trip. Our driver-guides drive and show you the island. Here are the people and the cars.</p>
      <h2 className="mt-10 text-[30px] font-medium tracking-tight">Our driver-guides</h2>
      <p className="mt-1 max-w-[62ch] text-mute">Licensed, and checked in person by our crew. Ask for one when you book; we confirm within 24 hours. Sample cards until real photos arrive.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{guides.map((g) => <GuideCard key={g.id} g={g} />)}</div>
      <h2 className="mt-12 text-[30px] font-medium tracking-tight">Our cars</h2>
      <p className="mt-1 text-mute">Chosen by the size of your group. Every car has air conditioning. Sample photos.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cars.map((c) => <CarCard key={c.id} c={c} />)}</div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-lime p-5">
        <p><b className="block text-lead">Prefer your own route?</b>Hire a car and driver-guide by the day{from ? `, from ${formatMoney(from)} a day (sample)` : ""}.</p>
        <ButtonLink href="/car-hire" variant="ink" large chevron>Hire by the day</ButtonLink>
      </div>
      <h2 className="mt-12 text-[30px] font-medium tracking-tight">The planners</h2>
      <p className="mt-1 text-mute">Plans your route · looks after you on the road · built the trip planner. <Link href="/#crew" className="tap underline">Read more on the home page</Link>.</p>
    </div>
  );
}
