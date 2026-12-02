import { CompareBar } from "@/components/trips/Compare";
import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/data/catalog";
import { AllTrips } from "@/components/trips/AllTrips";
import { KotiyaBox } from "@/components/trips/KotiyaBox";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Private Sri Lanka tours: 7, 10, 14 and 21-day itineraries with a driver-guide · MadeForSriLanka",
  description: "All ready private trips in Sri Lanka, with your own driver-guide. Real prices, best months, and every trip can be changed.",
};

export default async function TripsPage() {
  const { trips, groups, seasonTypes, monthNotes } = await getCatalog();
  return (
    <main className="bg-card"><div className="mx-auto max-w-[1280px] px-4 pb-16 pt-4">
      <h1 className="text-[clamp(34px,5vw,56px)] font-medium leading-tight tracking-[-0.03em]">All ready trips</h1>
      <p className="mt-1.5 text-lead text-mute">Book one as it is, or change any stop, day or hotel. Or <Link href="/car-hire" className="py-[11px] underline underline-offset-4">hire a car and driver-guide by the day</Link>.</p>
      <KotiyaBox />
      <AllTrips trips={trips} groups={groups} seasonTypes={seasonTypes} monthNotes={monthNotes} />
      <CompareBar />
    </div></main>
  );
}
