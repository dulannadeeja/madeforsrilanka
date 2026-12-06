import type { MetadataRoute } from "next";
import { getThings } from "@/lib/data/things";
import { getCatalog } from "@/lib/data/catalog";
import { sitemapEntries } from "@/lib/seo/site-map";
import { SITE_URL } from "./layout";

export const revalidate = 86400;

/** /sitemap.xml: every public page (step 8.1). New trips, things to do and places join it from the database. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [c, d] = await Promise.all([getCatalog(), getThings()]);
  return sitemapEntries(SITE_URL, { trips: c.trips.map((t) => t.slug), things: d.things.map((x) => x.id), areas: d.areas.map((a) => a.slug), places: d.pages.map((p) => p.id) });
}
