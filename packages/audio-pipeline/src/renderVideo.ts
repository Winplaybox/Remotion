import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import type { CinematicAudioProps } from "../../../engines/cinematic-audio/src/model";

let serveUrl: string | undefined;
export async function renderCinematicVideo(props: CinematicAudioProps, output: string) {
  serveUrl ??= await bundle({ entryPoint: path.resolve("apps/audio-pipeline/remotion/index.ts"), webpackOverride: (config) => config });
  const inputProps = props as unknown as Record<string, unknown>;
  const composition = await selectComposition({ serveUrl, id: "CinematicAudio", inputProps });
  await renderMedia({
    composition, serveUrl, codec: "h264", audioCodec: "aac", outputLocation: output,
    inputProps, pixelFormat: "yuv420p",
    concurrency: Number(process.env.REMOTION_CONCURRENCY ?? 2),
    onProgress: ({ progress }) => { if (Math.round(progress * 100) % 10 === 0) process.stdout.write(`\r[render] ${Math.round(progress * 100)}%`); },
  });
  process.stdout.write("\n");
}
