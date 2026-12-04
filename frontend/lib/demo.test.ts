import { afterEach, describe, expect, it, vi } from "vitest";

const recorded = { id: "1edf12b65149", repo: "opendoor-labs/pyfin", status: "risen" };

function fakeFetch() {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.startsWith("/demo/jobs.json")) return new Response(JSON.stringify([recorded]));
    if (url.startsWith("/demo/1edf12b65149.json")) return new Response(JSON.stringify(recorded));
    if (url.startsWith("/demo/")) return new Response("missing", { status: 404 });
    throw new TypeError("Failed to fetch"); // the live API is unreachable
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("recorded demo fallback", () => {
  it("serves recorded runs when the API is unreachable and switches into demo mode", async () => {
    vi.stubGlobal("fetch", fakeFetch());
    const { api } = await import("./api");
    const { isDemo } = await import("./demo");
    expect(isDemo()).toBe(false);
    expect(await api.jobs()).toEqual([recorded]);
    expect(isDemo()).toBe(true);
    expect((await api.jobWithSeq("1edf12b65149")).job.repo).toBe("opendoor-labs/pyfin");
    expect(api.patchUrl("1edf12b65149")).toBe("/demo/1edf12b65149.patch");
    expect((await api.health()).version).toBe("demo");
  });

  it("explains instead of pretending when an action needs the live API", async () => {
    vi.stubGlobal("fetch", fakeFetch());
    const { api } = await import("./api");
    await api.jobs();
    await expect(api.summon("https://github.com/nvie/times")).rejects.toThrow(/recorded run/);
  });

  it("rejects unknown or malformed ids", async () => {
    vi.stubGlobal("fetch", fakeFetch());
    const { api } = await import("./api");
    await expect(api.job("../../etc")).rejects.toThrow();
  });
});
