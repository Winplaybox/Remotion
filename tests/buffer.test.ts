import { bufferOf, HORIZON_DAYS } from "../scripts/buffer";

describe("buffer report", () => {
  const env = process.env.REPO_VARS;
  beforeEach(() => { delete process.env.REPO_VARS; });
  afterEach(() => { if (env === undefined) delete process.env.REPO_VARS; else process.env.REPO_VARS = env; });

  it("written channels stop at the first post that does not resolve", () => {
    const r = bufferOf("dharm-sankat", "2026-12-01");
    expect(r.generated).toBe(false);
    expect(r.firstMissing).toBe(46);
    expect(r.coveredThrough).toBe("2026-12-30");
    expect(r.daysAhead).toBe(29);
  });

  it("code-generated channels cover the whole horizon", () => {
    const r = bufferOf("chakra-puzzle", "2026-12-01");
    expect(r).toMatchObject({ generated: true, firstMissing: null, notStarted: false });
    expect(r.daysAhead).toBe(HORIZON_DAYS);
  });

  it("a skipped slot (no sourced episode) ends the buffer instead of counting as generated", () => {
    process.env.REPO_VARS = JSON.stringify({ START_UNPAPER_SHORT: "2026-12-01" });
    const r = bufferOf("unpaper-short", "2026-12-01");
    expect(r.generated).toBe(false);
    expect(r.firstMissing).not.toBeNull();
  });

  it("a channel still off by its 2099 start is not started, not generated", () => {
    expect(bufferOf("breaking-desk", "2026-12-01")).toMatchObject({ notStarted: true, generated: false, daysAhead: 0, coveredThrough: null });
  });

  it("uses START_ and LIVE_ repo variables like the publisher", () => {
    process.env.REPO_VARS = JSON.stringify({ START_DHARM_SANKAT: "2026-11-17", LIVE_DHARM_SANKAT: "true" });
    expect(bufferOf("dharm-sankat", "2026-12-01")).toMatchObject({ live: true, startDate: "2026-11-17" });
  });
});
