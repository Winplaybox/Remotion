# Science Ki Seeti (science-cutaway)

Hinglish daily-life science Shorts/Reels (40-50 s, 1080x1920, 30 fps). Everyday Indian things are cut open and shown working.
Drawn in Python + cairo, voice = Kokoro (free, Apache-2.0), music and effects synthesised in `audio.py`. No paid tools, no stock.

- `kit.py` drawing helpers, captions, mascot `seetu` (pressure cooker). `voice.py` = script lines per episode (`S`).
- `episodes/<name>.py` = `draw(g, v, t)`: one scene per script line (`b` = line index, `u` = seconds into it).
- `audio.py` = music root/tempo + effect cues per episode (`C`).
- `./make.sh <name> still` draws a contact sheet (look at it first); `./make.sh <name>` renders `out/<name>.mp4`.

## Publishing
Put on branch `render-queue`: `video/science-ki-seeti/post-NNN.mp4` and `meta/science-ki-seeti/post-NNN.json`
(title <= 100, description, tags, caption, comment, language "hi", categoryId "27"). Post N = 21 Dec 2026 + N days, 20:30 IST.
Since 22 Dec 2026 Claude's scheduled tasks publish them (YouTube Studio in the browser, Instagram by connector).
**Do not set `LIVE_SCIENCE_KI_SEETI=true` while those tasks run**: `publish-channels.yml` would publish as well.
To move to the workflow later: stop the tasks, then use `START_SCIENCE_KI_SEETI=2026-12-22`. Keep 3 posts ahead.

## Rules for every episode
- Each fact checked on at least two reliable sources; sources go in the description. No medical claims.
- New scenes for the new idea: never recolour an old episode (YouTube demonetises template-like channels).
- Safety line whenever viewers could copy something dangerous.

| Post | Episode |
|---|---|
| 1 | cooker |
| 2 | tawa |
| 3 | roti |
