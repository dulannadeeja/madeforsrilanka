import { refreshAllowed, refreshSite } from "@/lib/data/refresh";

/** POST /api/refresh with "Authorization: Bearer <REFRESH_SECRET>": every page shows the database's data on its next visit. */
export async function POST(req: Request) {
  if (!process.env.REFRESH_SECRET) return new Response("not set up", { status: 404 });
  if (!refreshAllowed(req.headers.get("authorization"))) return new Response("not allowed", { status: 401 });
  return Response.json({ ok: true, ...(await refreshSite()) });
}
