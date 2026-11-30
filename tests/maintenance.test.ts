import { filesOf } from "../scripts/telegram/maintenance";

describe("bot maintenance retention", () => {
  it("collects video, thumbnail and every short, skipping empty keys", () => {
    expect(filesOf({ code: "JOB-1", file: "jobs/JOB-1/video.mp4", thumb: "", shorts: null })).toEqual(["jobs/JOB-1/video.mp4"]);
    expect(filesOf({ code: "JOB-2", file: null, thumb: null, shorts: [{ file: "jobs/JOB-2/short-1.mp4" }, { file: "" }, {}] })).toEqual(["jobs/JOB-2/short-1.mp4"]);
    expect(filesOf({ code: "JOB-3", file: "a.mp4", thumb: "a.jpg", shorts: [] })).toEqual(["a.mp4", "a.jpg"]);
  });
});

import { expiredMetaObjects } from "../scripts/telegram/maintenance";

describe("expiredMetaObjects", () => {
  const now = Date.parse("2026-11-30T12:00:00Z");
  const items = [
    { name: "old.mp4", id: "1", created_at: "2026-11-20T00:00:00Z" },
    { name: "fresh.mp4", id: "2", created_at: "2026-11-30T04:00:00Z" },
    { name: "folder", id: null, created_at: null },
    { name: "nodate.mp4", id: "3", created_at: null }
  ];
  it("deletes only dated files older than the window; never folders or undated files", () => {
    expect(expiredMetaObjects(items, "remotion/x", now, 2)).toEqual(["remotion/x/old.mp4"]);
  });
});
