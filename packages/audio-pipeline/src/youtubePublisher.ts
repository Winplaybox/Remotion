import fs from "node:fs";
import { youtubeClient, uploadYouTube } from "../../../scripts/publish/youtube";

export interface PublishMetadata { title: string; description: string; tags: string[]; }
export async function publishVideo(args: { video: string; thumbnail: string; metadata: PublishMetadata; jobId: string; publishAt?: string }) {
  const token = process.env.YT_TOKEN_JSON;
  const secret = process.env.YT_CLIENT_SECRET_JSON;
  const invisible = (n: number) => String.fromCharCode([0x200b, 0x200c, 0x200d, 0x2060][n] ?? 0x200b);
  const marker = String.fromCharCode(0x2063) + Array.from(Buffer.from(args.jobId).toString("hex")).map((digit) => {
    const value = Number.parseInt(digit, 16);
    return invisible(value >> 2) + invisible(value & 3);
  }).join("") + String.fromCharCode(0x2063);
  const metadata = { ...args.metadata, description: `${args.metadata.description}\n\n${marker}` };
  let videoId: string;
  const yt = youtubeClient(token, secret);
  const channel = await yt.channels.list({ part: ["contentDetails"], mine: true });
  const uploads = channel.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (uploads) {
    const recent = await yt.playlistItems.list({ part: ["snippet"], playlistId: uploads, maxResults: 50 });
    const duplicate = recent.data.items?.find((item) => item.snippet?.description?.includes(marker));
    const existingId = duplicate?.snippet?.resourceId?.videoId;
    if (existingId) {
      videoId = existingId;
      console.log(`[YouTube] idempotency match: reusing ${videoId}`);
    } else if (args.publishAt) {
      videoId = await uploadYouTube({
        video: args.video,
        meta: { ...metadata, caption: metadata.description, categoryId: process.env.YT_CATEGORY_ID ?? "22", language: process.env.CONTENT_LANGUAGE ?? "en", madeForKids: false },
        publishAt: args.publishAt, tokenJson: token, clientSecretJson: secret, idempotencyKey: args.jobId,
      });
    } else {
      const response = await yt.videos.insert({
        part: ["snippet", "status"],
        requestBody: {
          snippet: { title: metadata.title.slice(0, 100), description: metadata.description, tags: metadata.tags, categoryId: process.env.YT_CATEGORY_ID ?? "22" },
          status: { privacyStatus: "public", selfDeclaredMadeForKids: false },
        },
        media: { body: fs.createReadStream(args.video) },
      });
      videoId = response.data.id ?? "";
      if (!videoId) throw new Error("YouTube immediate upload returned no video ID");
    }
  } else {
    throw new Error("YouTube channel uploads playlist unavailable; refusing non-idempotent upload");
  }
  await yt.thumbnails.set({ videoId, media: { body: fs.createReadStream(args.thumbnail) } });
  return { videoId, url: `https://www.youtube.com/watch?v=${videoId}`, publishAt: args.publishAt ?? null };
}
