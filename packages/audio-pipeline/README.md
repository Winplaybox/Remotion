# Cinematic Audio Pipeline

End-to-end YouTube source ingestion, OVD MP3 extraction, cinematic AI storyboard/art generation, Remotion render, QA gate and YouTube upload/scheduling.

## Requirements
- Node.js 20+
- FFmpeg + ffprobe on PATH
- Existing OVD backend with an audio-only MP3 endpoint
- YouTube Data API v3 key for source metadata
- OpenAI-compatible chat completion endpoint and image generation API
- YouTube OAuth token with youtube.upload / youtube scopes

## Configure
Copy `.env.example` to `.env`. The OVD adapter intentionally does not implement a downloader. Map the existing OVD endpoint contract using:
- `OVD_AUDIO_START_URL`: POST JSON `{ "url": "...", "format": "mp3", "audioOnly": true }`
- start response: `{ "jobId": "...", "status": "queued" }` or a direct `downloadUrl`, `audioUrl` or `outputUrl`
- `OVD_AUDIO_STATUS_URL_TEMPLATE`: status URL containing `{jobId}`; response returns status and one of the audio URL fields
- optional `OVD_AUDIO_DOWNLOAD_URL_TEMPLATE`: download URL containing `{jobId}` when status endpoint does not return a URL
- optional auth header/scheme variables for the existing service

If the actual OVD contract uses different request or response fields, change only `ovdClient.ts` to map it; do not add downloader logic.

## Run a single job
```bash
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

Webhook server:
```bash
npm run pipeline:submit -- --server
curl -X POST http://localhost:8787/jobs -H "Authorization: Bearer $PIPELINE_WEBHOOK_SECRET" -H "Content-Type: application/json" -d '{"url":"https://youtu.be/VIDEO_ID","aspect":"9:16","publishAt":"2026-12-10T19:00","timezone":"Asia/Kolkata"}'
```

## Output and states
Job manifests and rendered MP4s live under `output/audio-pipeline/<jobId>/`; generated image/audio assets are under `public/audio-pipeline/<jobId>/` for Remotion static-file access. State progression: pending → audio_ready → assets_generated → rendered → uploaded/scheduled. Any failed stage marks the job failed and prevents subsequent publishing.

## Notes
- The renderer derives exact frame count from the MP3 duration using `getAudioDurationInSeconds` in the Remotion composition metadata callback.
- The generated poster contains no text. The thumbnail is composited separately with SVG overlay text.
- Scene count and scene prompts are LLM-generated. Captions are burned into the composition.
- Automatic publishing is enabled when credentials are present. Use licensed/owned audio and content only.
- Configure the OVD adapter to match the deployed API contract before running; the repository does not contain the OVD base URL or route schema.
