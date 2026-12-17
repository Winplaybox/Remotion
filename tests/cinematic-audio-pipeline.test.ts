import { dimensionsForAspect } from "../engines/cinematic-audio/src/model";
import { normalizePublishAt } from "../packages/audio-pipeline/src/pipelineOrchestrator";

describe("cinematic audio pipeline contracts", () => {
  test("uses exact landscape and portrait render dimensions", () => {
    expect(dimensionsForAspect("16:9")).toEqual({ width: 1920, height: 1080 });
    expect(dimensionsForAspect("9:16")).toEqual({ width: 1080, height: 1920 });
  });
  test("converts Asia/Kolkata local schedule to UTC", () => {
    expect(normalizePublishAt("2026-12-10T19:00", "Asia/Kolkata")).toBe("2026-12-10T13:30:00.000Z");
  });
  test("preserves an explicit UTC timestamp", () => {
    expect(normalizePublishAt("2026-12-10T13:30:00.000Z", "Asia/Kolkata")).toBe("2026-12-10T13:30:00.000Z");
  });
});
