import { describe, expect, it, vi } from "vitest";

const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath }));
const { refreshAllowed, refreshSite } = await import("./refresh");
const { POST } = await import("@/app/api/refresh/route");

/** Pages refresh as soon as data changes (step 7.5). */
const secret = "s".repeat(32);
const call = (auth?: string) => POST(new Request("http://x.test/api/refresh", { method: "POST", headers: auth ? { authorization: auth } : {} }));

describe("refresh every page now", () => {
  it("rebuilds every page, from the root layout down", async () => {
    revalidatePath.mockClear();
    expect((await refreshSite()).refreshedAt).toMatch(/^\d{4}-\d\d-\d\dT/);
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });
  it("only with the right secret; off when no strong secret is set", () => {
    expect(refreshAllowed(`Bearer ${secret}`, secret)).toBe(true);
    expect(refreshAllowed(`Bearer ${secret}x`, secret)).toBe(false);
    expect(refreshAllowed(secret, secret)).toBe(false); // no "Bearer "
    expect(refreshAllowed(null, secret)).toBe(false);
    expect(refreshAllowed("Bearer short", "short")).toBe(false); // too short to be safe
    expect(refreshAllowed("Bearer ", undefined)).toBe(false);
  });
  it("the address: 404 until set up, 401 without the secret, refreshes with it", async () => {
    revalidatePath.mockClear();
    vi.stubEnv("REFRESH_SECRET", "");
    expect((await call(`Bearer ${secret}`)).status).toBe(404);
    vi.stubEnv("REFRESH_SECRET", secret);
    expect((await call()).status).toBe(401);
    expect((await call("Bearer wrong")).status).toBe(401);
    expect(revalidatePath).not.toHaveBeenCalled();
    const r = await call(`Bearer ${secret}`);
    expect([r.status, (await r.json()).ok]).toEqual([200, true]);
    expect(revalidatePath).toHaveBeenCalledTimes(1);
    vi.unstubAllEnvs();
  });
});
