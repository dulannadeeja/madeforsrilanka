import type { MetadataRoute } from "next";
import { robotsRules } from "@/lib/seo/site-map";
import { SITE_URL } from "./layout";

/** /robots.txt (step 8.1): the live site lists its sitemap and keeps guest pages out; test sites are shut. */
export default function robots(): MetadataRoute.Robots {
  return robotsRules(SITE_URL, process.env.VERCEL_ENV === undefined || process.env.VERCEL_ENV === "production");
}
