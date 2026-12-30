/**
 * What Google may read (step 8.1): the sitemap's pages, the paths robots.txt keeps out, and each page's one main address.
 * Booking, payment and My booking pages carry a guest's code or secret: never listed, never crawled (they are noindex too).
 */
import type { MetadataRoute } from "next";

/** Pages with no data behind their address, in the order the site's menu shows them. */
export const FIXED_PAGES = ["/", "/trips", "/things-to-do", "/places", "/car-hire", "/plan", "/crew", "/safety", "/terms", "/privacy"] as const;

/** Never crawled: guest pages, the API and the components page. */
export const PRIVATE_PATHS = ["/api/", "/book", "/basket", "/pay/", "/my-booking", "/components", "/your-trip/"] as const;

export type SitemapData = { trips: string[]; things: string[]; areas: string[]; places: string[] };

/** Every public page's full address. */
export function sitemapEntries(site: string, d: SitemapData): MetadataRoute.Sitemap {
  const base = site.replace(/\/+$/, "");
  const paths = [
    ...FIXED_PAGES,
    ...d.trips.map((s) => `/trips/${s}`),
    ...d.things.map((s) => `/things-to-do/${s}`),
    ...d.areas.map((s) => `/things-to-do/area/${s}`),
    ...d.places.map((s) => `/places/${s}`),
  ];
  return [...new Set(paths)].map((p) => ({ url: base + (p === "/" ? "" : p) }));
}

/** Only the live site is crawled; a test site (Vercel preview) shuts every page. */
export function robotsRules(site: string, live: boolean): MetadataRoute.Robots {
  const base = site.replace(/\/+$/, "");
  if (!live) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: [...PRIVATE_PATHS] }, sitemap: `${base}/sitemap.xml` };
}

/** A page's one main address, so a link with ?adults=… or a filter counts as the same page. */
export const canonical = (path: string) => ({ canonical: path });
