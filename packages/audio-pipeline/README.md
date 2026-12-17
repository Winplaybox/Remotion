# Cinematic Audio Pipeline

End-to-end YouTube source ingestion, OVD MP3 extraction, cinematic AI storyboard/art generation, Remotion rendering, media QA and YouTube upload/scheduling.

## Requirements
- Node.js 20+
- FFmpeg + ffprobe on PATH
- Existing OVD backend
- YouTube Data API v3 key for source metadata
- OpenAI-compatible chat completion and image-generation endpoints
- YouTube OAuth token with upload permissions

## Existing OVD integration
The adapter uses the known deployed routes:
- Base URL: `https://ovd.winplaybox.in` (override with `OVD_BASE_URL`)
- Audio extraction: `POST /api/extract` with JSON body `{ "url": "<YouTube URL>" }`
- Audio download: `GET /api/download?token=<DOWNLOAD_TOKEN>`

The adapter accepts a token field (`token`, `download_token`, `downloadToken`) or a direct download URL. For asynchronous responses, set `OVD_AUDIO_STATUS_URL_TEMPLATE` to a status endpoint containing `{jobId}`. If the deployed response shape differs, update only `ovdClient.ts`; this project does not implement downloader logic.

The adapter explicitly detects HTML responses. If `/api/extract` returns HTML, verify that the domain's `/api/*` route points to the backend rather than the frontend.

## Configure
Copy `.env.example` to `.env` and fill in API keys, OAuth token JSON and OVD credentials. The CLI loads `.env` automatically.

## Run one video
```bash
npm install
npm run pipeline:submit -- --url "https://www.youtube.com/watch?v=VIDEO_ID" --aspect 9:16
```

Schedule at 7:00 PM India time:
```bash
npm run pipeline:submit -- --url "https://www.youtube.com/watch?v=VIDEO_ID" --aspect 9:16 --publish-at "2026-12-10T19:00" --timezone Asia/Kolkata
```

Batch queue:
```json
{ "urls": ["https://www.youtube.com/watch?v=VIDEO_ID_1", "https://youtu.be/VIDEO_ID_2"] }
```
```bash
npm run pipeline:submit -- --queue queue.json --aspect 16:9
```

Webhook:
```bash
npm run pipeline:server
curl -X POST http://localhost:8787/jobs \
  -H "Authorization: Bearer $PIPELINE_WEBHOOK_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://youtu.be/VIDEO_ID","aspect":"9:16","publishAt":"2026-12-10T19:00","timezone":"Asia/Kolkata"}'
```

## Production flow
1. Fetch source title, description and tags from YouTube Data API.
2. Extract MP3 through the existing OVD API.
3. Generate new metadata, a 5–8-scene storyboard, a text-free poster and cinematic scene artwork.
4. Generate a separate thumbnail by compositing the overlay headline with FFmpeg drawtext.
5. Render H.264/AAC in Remotion. The composition uses `getAudioDurationInSeconds` for exact duration and `useAudioData` + `visualizeAudio` for the reactive spectrum.
6. QA verifies H.264/AAC streams, aspect dimensions, audio/video duration tolerance and full FFmpeg decode.
7. Upload immediately or schedule privately with YouTube `publishAt`; set the custom thumbnail. A job ID marker provides retry idempotency.

## State and artifacts
States: `pending → audio_ready → assets_generated → rendered → uploaded/scheduled`, or `failed`.
- Job manifests and final MP4: `output/audio-pipeline/<jobId>/`
- Temporary audio and generated images: `public/audio-pipeline/<jobId>/`
- Temporary assets are removed after successful publish unless `PIPELINE_KEEP_ASSETS=true`.

Automatic publishing is enabled when valid credentials are configured. Use only source audio and visuals you own or are licensed to republish.
