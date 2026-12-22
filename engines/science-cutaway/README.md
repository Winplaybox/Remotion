# Science Ki Seeti (science-cutaway)

Hinglish daily-life science Shorts/Reels (40-50 s, 1080x1920, 30 fps). Everyday Indian things are cut open and shown working.
Drawn in Python + cairo, voice = Kokoro (free, Apache-2.0), music and effects synthesised in `audio.py`. No paid tools, no stock.

- `kit.py` drawing helpers, captions, mascot `seetu` (pressure cooker). `voice.py` = script lines per episode (`S`).
- `episodes/<name>.py` = `draw(g, v, t)`: one scene per script line (`b` = line index, `u` = seconds into it).
- `audio.py` = music root/tempo + effect cues per episode (`C`).
- `./make.sh <name> still` draws a contact sheet (look at it first); `./make.sh <name>` renders `out/<name>.mp4`.

## Publishing
Put on branch `render-queue`: `video/science-ki-seeti/post-NNN.mp4` and `meta/science-ki-seeti/post-NNN.json`
(title <= 100, description, tags, caption, language "hi", categoryId "28"). `publish-channels.yml` uploads post N at
20:30 IST on day N from `START_SCIENCE_KI_SEETI`, then Instagram +5 min. A missing video or metadata = nothing is published.
Keep at least 3 posts ahead.

## Rules for every episode
- Each fact checked on at least two reliable sources; sources go in the description. No medical claims.
- New scenes for the new idea: never recolour an old episode (YouTube demonetises template-like channels).
- Safety line whenever viewers could copy something dangerous.

| Post | Episode |
|---|---|
| 1 | cooker |
| 2 | tawa |
| 3 | roti |
