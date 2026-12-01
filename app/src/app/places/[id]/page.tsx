import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlace } from "@/lib/data/trip";
import { ComingSoon } from "@/components/site/ComingSoon";

export const revalidate = 300;
export const metadata: Metadata = { robots: { index: false } };

/** Temporary place page; the full place page comes in step 5 part 3. */
export default async function PlacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getPlace(id);
  if (!p || !p.isPage) notFound();
  return <ComingSoon title={p.name} line={p.what ?? ""} />;
}
