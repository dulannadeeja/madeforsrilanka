/**
 * npm run refresh: after changing prices, trips or things to do in the database, rebuild every page now (step 7.5).
 * Needs REFRESH_SECRET (the same value as in Vercel). SITE is the site to refresh (default: the live site).
 */
async function main() {
  const secret = process.env.REFRESH_SECRET, site = (process.env.SITE ?? "https://www.madeforsrilanka.com").replace(/\/$/, "");
  if (!secret) throw new Error("Set REFRESH_SECRET first (the same value as in Vercel)");
  const r = await fetch(`${site}/api/refresh`, { method: "POST", headers: { authorization: `Bearer ${secret}` } });
  if (!r.ok) throw new Error(`Refresh failed: ${r.status} ${await r.text()}`);
  console.log(`Refreshed ${site}:`, await r.json());
}
main().catch((e) => { console.error(e.message); process.exit(1); });
