# Inside The Unseen (inside-unseen)

English daily Shorts/Reels for a worldwide audience: one everyday machine goes from solid to see-through and the 3D simulation shows how it works.
Real 3D in three.js, filmed frame by frame in headless Chromium. Voice = Kokoro `am_michael` (free). Music and effects synthesised in `audio.py`. No paid tools, no stock, no AI video.

| | |
|---|---|
| YouTube | Inside The Unseen, @InsideTheUnseen3D, channel id UCaft2mWNPNj6UR7K9vDKJCA |
| Instagram | @insidetheunseen3d |
| Facebook Page | Inside The Unseen, asset_id 1496451220223687, business_id 1588014861295813 |
| Publishing | post N = 22 Dec 2026 + N days, 22:30 IST (noon in New York, 5 pm in London) |

- `core.js` stage, lights, materials `M`, `xray()`, `Shell` (the scan that turns solid into x-ray), `person`, `sparks`, `camPath`, labels / headlines / captions.
- `blob(f,bounds,h)` in `core.js` turns a distance function into a smooth mesh (hands, heads, fruit); build it from `limb` and `smin`.
- `episodes/<name>.js` exports `(S,D)=>({update(t),over(t,o)})`. `D.T[i]` = [start,end] of spoken line i, `D.C` = caption chunks. Tie every motion to those times.
- `voice.py` `S` = script lines. `audio.py` `CFG` = music root, tempo and an effects function per episode.
- `./make.sh <name> still 0 3 8 ...` then look at the sheet; `./make.sh <name>` renders.

## Rules for every episode
- 28 to 38 seconds, 8 to 10 short lines. The first line is a surprising question or claim and the x-ray picture is already moving at second 0. One new view at least every 4 seconds.
- Motion must follow the real mechanism (ratios, order, direction), computed from geometry, not faked. Check facts on two reliable sources; put them in the description. Say when something is slowed down or simplified.
- A new object, new geometry and new camera moves every time. Never recolour an old episode: YouTube does not monetise template-like channels. Do not repeat a Science Ki Seeti script in English.
- No brands, logos, real people, medical claims, weapons, or lock-picking and tampering instructions.
- Headline text at y 250 to 480, captions at y 1400, nothing important below y 1550. Watch for white-out: if a part turns white, lower its emissive or the light.
- Never call it a photo or real footage. The narrator is an AI voice and the description says so.

| Post | Episode |
|---|---|
| 1 | elevator |
| 2 | engine |
| 3 | escalator |
| 4 | phone |
| 5 | fridge |
| 6 | gearbox |
| 7 | vending |
| 8 | toilet |
| 9 | jet |
| 10 | nozzle |
| 11 | diff |

Posts 10 and 11 run one day later than the formula above (2 and 3 Jan 2027): no reel was ready for 1 Jan. Trust `publishAt` in the meta file.

Next topics: `PLAN.md`.
