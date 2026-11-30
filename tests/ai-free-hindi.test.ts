import { AI_TOOLS, aiToolSkipReason, toolForPost } from "../content/ai-free-hindi/tools";
import { aiToolShortForDay, aiToolShortDuration, aiToolShortVoiceLines, sceneStarts, FPS } from "../engines/ai-tool-short/src/model";
import { CHANNELS } from "../channels/channels";

describe("AI Free Hindi — verified tool content", () => {
  it("every tool has an https source, a check date and unique id", () => {
    const ids = new Set<string>();
    for (const t of AI_TOOLS) {
      expect(t.source.url).toMatch(/^https:\/\//);
      expect(t.source.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(ids.has(t.id)).toBe(false);
      ids.add(t.id);
      expect(t.steps).toHaveLength(3);
      expect(t.free.tts.length).toBeGreaterThan(10);
    }
  });

  it("post with no verified tool is skipped, never invented", () => {
    expect(aiToolSkipReason(1)).toBeUndefined();
    expect(aiToolSkipReason(AI_TOOLS.length + 1)).toMatch(/no verified tool/);
    expect(toolForPost(AI_TOOLS.length + 1)).toBeUndefined();
  });

  it("is deterministic and voice lines are spaced, inside the video, uniquely named", () => {
    for (let n = 1; n <= AI_TOOLS.length; n++) {
      const p = aiToolShortForDay(n);
      expect(aiToolShortForDay(n)).toEqual(p);
      const total = aiToolShortDuration(p) / FPS;
      const lines = aiToolShortVoiceLines(p);
      expect(new Set(lines.map((l) => l.file)).size).toBe(lines.length);
      const st = sceneStarts(p);
      expect(st).toHaveLength(7);
      for (let i = 0; i < lines.length; i++) {
        expect(lines[i]!.at).toBeLessThan(total);
        if (i > 0) expect(lines[i]!.at - lines[i - 1]!.at).toBeGreaterThanOrEqual(0.6);
      }
      expect(total).toBeGreaterThan(20);
      expect(total).toBeLessThan(75);
    }
  });

  it("channel stays disabled until approved", () => {
    const c = CHANNELS["ai-free-hindi"]!;
    expect(c.autoPublish).toBe(false);
    expect(c.startDate).toBe("2099-01-01");
    expect(c.skip!(1)).toBeUndefined();
  });
});
