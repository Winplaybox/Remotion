import fs from "node:fs";
import { youtubeClient, uploadYouTube } from "../../../scripts/publish/youtube";

export interface PublishMetadata { title: string; description: string; tags: string[]; }
export async function publishVideo(args: { video: string; thumbnail: string; metadata: PublishMetadata; publishAt?: string }) {
  const token = process.env.YT_TOKEN_JSON;
  const secret = process.env.YT_CLIENT_SECRET_JSON;
  let videoId: string;
  if (args.publishAt) {
    videoId = await uploadYouTube({
      video: args.video,
      meta: { ...args.metadata, categoryId: process.env.YT_CATEGORY_ID ?? "22", language: process.env.CONTENT_LANGUAGE ?? "en", madeForKids: false },
      publishAt: args.publishAt,
      tokenJson: token,
      clientSecretJson: secret,
    });
  } else {
    const yt = youtubeClient(token, secret);
    const response = await yt.videos.insert({
      part: ["snippet", "status"],
      requestBody: {
        snippet: { title: args.metadata.title.slice(0, 100), description: args.metadata.description, tags: args.metadata.tags, categoryId: process.env.YT_CATEGORY_ID ?? "22" },
        status: { privacyStatus: "public", selfDeclaredMadeForKids: false },
      },
      media: { body: fs.createReadStream(args.video) },
    });
    videoId = response.data.id ?? "";
    if (!videoId) throw new Error("YouTube immediate upload returned no video ID");
  }
  await ytSetThumbnail(videoId, args.thumbnail);
  return { videoId, url: `https://www.youtube.com/watch?v=${videoId}`, publishAt: args.publishAt ?? null };
}
async function ytSetThumbnail(videoId: string, file: string) {
  const yt = youtubeClient(process.env.YT_TOKEN_JSON, process.env.YT_CLIENT_SECRET_JSON);
  await yt.thumbnails.set({ videoId, media: { body: fs.createReadStream(file) } });
}
