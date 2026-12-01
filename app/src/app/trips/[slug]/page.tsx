import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getCatalog } from "@/lib/data/catalog";
import { ComingSoon } from "@/components/site/ComingSoon";

export const revalidate = 300;
export const metadata: Metadata = { robots: { index: false } };

/** Temporary trip page; the full trip page comes in step 5 part 2. Old trip links go to their new trip. */
export default async function TripPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { trips, redirects } = await getCatalog();
  if (redirects[slug]) permanentRedirect(`/trips/${redirects[slug]}`);
  const t = trips.find((x) => x.slug === slug);
  if (!t) notFound();
  return <ComingSoon title={t.name} line={`${t.nights} nights · ${t.nights + 1} days${t.plainLine ? ` · ${t.plainLine}` : ""}`} />;
}
