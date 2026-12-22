import { CHANNELS, isLive, type ChannelConfig } from "../channels/channels";
import { queuedMeta } from "../scripts/queued-meta";

const good = { title: "Roti kyu fulti hai?", description: "d", caption: "c", language: "hi", categoryId: "28", tags: ["roti"] };

describe("science-ki-seeti", () => {
  it("is off until its repo variables are set and only publishes finished videos", () => {
    const c = CHANNELS["science-ki-seeti"] as ChannelConfig;
    expect(c.queueOnly).toBe(true);
    expect(isLive("science-ki-seeti")).toBe(false);
  });
  it("accepts complete metadata", () => { expect(queuedMeta(JSON.stringify(good))).toMatchObject({ title: good.title, madeForKids: false }); });
  it.each([{ title: "" }, { title: "x".repeat(101) }, { tags: [] }, { caption: undefined }])("rejects %j", (bad) => {
    expect(() => queuedMeta(JSON.stringify({ ...good, ...bad }))).toThrow(/queued metadata/);
  });
});
