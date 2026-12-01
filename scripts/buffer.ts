/**
 * How many days of posts are written ahead for every channel (read only; nothing is rendered or posted).
 * A post counts as written when `resolve(n)` returns props, i.e. the same check the publisher fails on.
 *   npx ts-node scripts/buffer.ts [--out out/channel-buffer]
 */
import fs from "node:fs";
import path from "node:path";
import { CHANNELS, dateOfPost, isLive, isPostDay, postNumber, startDateOf, todayIST, type ChannelConfig, type ChannelId } from "../channels/channels";

/** Channels that still resolve this far ahead generate posts from code and never run out. */
export const HORIZON_DAYS = 60;

export interface BufferRow {
  channel: ChannelId;
  name: string;
  live: boolean;
  startDate: string;
  /** First post that is not written (null: nothing missing within the horizon or the dated list). */
  firstMissing: number | null;
  /** Last date whose every slot is written (null: not even the next posting day). */
  coveredThrough: string | null;
  /** Whole days after today that are covered (0 when only today, or nothing, is written). */
  daysAhead: number;
  /** Resolves for the whole horizon: posts come from code, not written files. */
  generated: boolean;
  /** First post is after the horizon (start date not reached, e.g. a channel still switched off by its 2099 start). */
  notStarted: boolean;
  error?: string;
}

const addDays = (date: string, k: number) => new Date(Date.parse(`${date}T00:00:00Z`) + k * 86_400_000).toISOString().slice(0, 10);
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

/** First post on or after `today` (the publisher's next post), or undefined when the channel has no more posting days. */
function nextPost(channel: ChannelId, today: string): number | undefined {
  const start = startDateOf(channel);
  const from = start > today ? start : today;
  for (let k = 0; k <= 400; k++) {
    const d = addDays(from, k);
    if (isPostDay(channel, d)) return postNumber(channel, d, 0);
  }
  return undefined;
}

export function bufferOf(channel: ChannelId, today: string = todayIST(), now: number = Date.now()): BufferRow {
  const cfg = CHANNELS[channel] as ChannelConfig;
  const row: BufferRow = { channel, name: cfg.name, live: isLive(channel, now), startDate: startDateOf(channel), firstMissing: null, coveredThrough: null, daysAhead: 0, generated: false, notStarted: false };
  try {
    const first = nextPost(channel, today);
    if (first === undefined) return row;
    const until = addDays(today, HORIZON_DAYS);
    if (dateOfPost(channel, first) > until) { row.notStarted = true; return row; }
    let last: string | null = null;
    for (let n = first; ; n++) {
      let date: string;
      try { date = dateOfPost(channel, n); } catch { break; } // dated list (long videos) ended
      if (date > until) { row.generated = true; break; }
      // A skipped slot (Unpaper / AI Free Hindi with no sourced episode) is a day the publisher posts nothing.
      let written = !cfg.skip?.(n);
      if (written) try { cfg.resolve(n); } catch { written = false; }
      if (!written) { row.firstMissing = n; last = addDays(date, -1); break; }
      last = date;
    }
    if (last && last >= dateOfPost(channel, first)) {
      row.coveredThrough = last;
      row.daysAhead = Math.max(0, daysBetween(today, last));
    }
  } catch (e) {
    row.error = e instanceof Error ? e.message : String(e);
  }
  return row;
}

function main() {
  const args = process.argv.slice(2);
  const i = args.indexOf("--out");
  const out = i >= 0 ? args[i + 1]! : "out/channel-buffer";
  const today = todayIST();
  const channels = (Object.keys(CHANNELS) as ChannelId[]).map((c) => bufferOf(c, today));
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, "buffer.json"), JSON.stringify({ generatedAt: new Date().toISOString(), today, horizonDays: HORIZON_DAYS, channels }, null, 2) + "\n");
  for (const r of channels) console.log(`${r.live ? "LIVE" : "off "} ${r.channel.padEnd(28)} ${r.notStarted ? `starts ${r.startDate}` : r.generated ? "generated" : `${r.daysAhead}d ahead, through ${r.coveredThrough ?? "-"}, missing #${r.firstMissing ?? "-"}`}${r.error ? `  ERROR ${r.error}` : ""}`);
}

if (require.main === module) main();
