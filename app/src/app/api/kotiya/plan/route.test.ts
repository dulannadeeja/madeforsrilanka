// Switchover S2: the address the browser calls. Uses the site's in-memory database (samples, published at start).
import { it, expect, describe } from "vitest";
import { POST } from "./route";
import { placeOf } from "@/lib/kotiya/serve/serve";

const good = { who: "couple", ages: [35, 33], tiles: ["hist", "wild"], nights: 10, month: 1, start: null };
const call = (body: string, type = "application/json") =>
  POST(
    new Request("http://x/api/kotiya/plan", {
      method: "POST",
      body,
      headers: { "x-forwarded-for": "203.0.113.7", "content-type": type },
    }),
  );

describe("S2 POST /api/kotiya/plan", () => {
  it("S2: good answers give a saved plan id and the result, never kept in a cache", async () => {
    const res = await call(JSON.stringify(good));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = await res.json();
    expect(body.id).toMatch(/^[a-z0-9]{12}$/);
    expect(body.result.options.length).toBeGreaterThan(0);
    // the search's own records stay on the server
    expect(body.result.diagnostics).toBeUndefined();
    expect(body.result.evidence).toBeUndefined();
    expect(body.result.trace).toBeUndefined();
  }, 120_000);

  it("S2: not JSON, bad answers and too big are refused with 400, 413 or 415", async () => {
    expect((await call("{not json")).status).toBe(400);
    expect((await call(JSON.stringify({ ...good, who: "boss" }))).status).toBe(400);
    expect((await call("x".repeat(8001))).status).toBe(413);
    // another site's plain form or text post is refused
    expect((await call(JSON.stringify(good), "text/plain")).status).toBe(415);
  }, 60_000);

  it("S2: the place is a hash of the first forwarded address, never the address", () => {
    const p = placeOf("203.0.113.7, 10.0.0.1");
    expect(p).toMatch(/^[0-9a-f]{32}$/);
    expect(p).toBe(placeOf("203.0.113.7"));
    expect(p).not.toContain("203");
    expect(placeOf(null)).toBeNull();
    expect(placeOf("")).toBeNull();
  });
});
