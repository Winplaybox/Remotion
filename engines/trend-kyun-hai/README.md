# Trend Kyun Hai

Hindi Shorts (40-57 s, 1080x1920) that explain the lasting "why" behind a Google Trends India topic. YouTube @TrendKyunHai
(channel UC7Nf2lnfDfdiu80m37H5CKQ). Post N = 22 Dec 2026 + N days, 19:00 IST. Shares kit/voice/audio with `engines/science-cutaway`.

- `script.py` = spoken lines (`S`), `sound.py` = music + effects (`X`), `episodes/<name>.py` = `draw(g, v, t)`, `tk.py` = look and helpers
  (`trendu` mascot, `phone`, `bar`, `woman`, `tick`, `cross`, `head`), `brand.py` = logo and banner.
- `./make.sh <name> still` draws a contact sheet: look at it first. `./make.sh <name>` renders.
- Queue: branch `render-queue`, `video/trend-kyun-hai/post-NNN.mp4` + `meta/trend-kyun-hai/post-NNN.json`.
- Big text y 340-420, content y 520-1340, captions y 1500, nothing below y 1650.

Rules: facts from two reliable sources, official first; no real people, logos, match clips or film stills; schemes = neutral facts, no politicians;
new scenes per episode; never name a real domain as fake unless two news sources do.

| Post | Episode | Trend |
|---|---|---|
| 1 | kamal | cm kamal yojana |
| 2 | muse | muse ai |
| 3 | spin | sri lanka vs india |
| 4 | startstop | tvs jupiter (auto start-stop) |
| 5 | boundary | sri lanka vs india (boundary catch rule) |
| 6 | dbt | pfms dbt (NPCI mapper) |
| 7 | ticket | King box office collection (gross vs net; not seen on Google Trends itself) |
| 8 | rollout | oppo coloros 17 december update (phased rollout) |
| 9 | beamer | india vs sri lanka (33-run over; beamer no-ball rule, free hit) |
| 10 | - | not made: 1 Jan 2027 had passed before the run, its ChatGPT brief became post 11 |
| 11 | hybrid | kia seltos hybrid india (how a hybrid charges without a plug) |
| 12 | masked | यूआईडीएआई (masked Aadhaar) |
| 13 | smsalert | UPI payment rules (no SMS needed up to ₹500 from 1 Jan 2027; seen on a Trends mirror, not on Google Trends itself) |
| 14 | umpirecall | nathan lyon / India vs Australia Tests (umpire's call; seen on a Trends mirror, not on Google Trends itself) |

## Topic order
First the checked ChatGPT brief `queue/brief/trend-kyun-hai/post-NNN.md` (how it is made: `CHATGPT.md`). Without one: Google Trends. `PLAN.md` holds one backup topic per date (series: Tech, Cricket, Yojana, Parda, Gaadi): use the row when no bigger
fitting trend exists, and mark it done there. Never two posts of the same series in a row.

## Small copy for Instagram/Facebook
Also queue `video/trend-kyun-hai/post-NNN-ig.mp4`, under 3.7 MB (Chrome's upload limit for Claude is 3.8 MB): two-pass x264, preset slow,
video kbit/s = 28800 / seconds - 72, audio AAC 64k, still 1080x1920.
