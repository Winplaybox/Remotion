# Nail The Pause (pause-challenge engine)
English 10 s looping mini-games for a US audience, 1080x1920, 30 fps. An object slides left and right 4 times, each pass faster; the viewer pauses when it fits the dashed outline (Sagar chose left-right over spinning, 23 Dec 2026).
A live FIT % is drawn on every frame, so a paused frame shows the score; exactly one frame per pass is 100% (`check()` fails the build otherwise).
YouTube @NailThePause (Google account ecashprogramkit@gmail.com, channel UCaM_4azOoFHQSvzPWtbs9RQ), Instagram @nailthepause, Facebook Page Nail The Pause (asset 1591026617418935, business 1588014861295813).

- `pc.py` engine, `scenes/<name>.py` one scene each: `X, Y, ROT` target, `PASSES` frames per pass (4 even numbers, sum 300), `LEAN` degrees and `LIFT` px at the sides (0 at the target), `SIDE` 1 starts right, `HEAD` two lines, `SAY`, `VOICE` (am_puck, af_heart, af_bella, am_michael), `ROOT`, `SEQ`; functions `shape` (outline), `obj` (moving thing at 0,0), `back` (static, drawn once), `live` (moving scenery; every period must divide 10 s), optional `over`.
- `python3 pc.py <name> still` checks the perfect frames and draws a contact sheet: look at it. `./make.sh <name>` renders `$PC_WORK/out/<name>.mp4` and the small `-ig.mp4`.
- Layout: try pill y 267, headline y 366 and 470 (second line at most 20 letters), object y 580-1300, score y 1446, hint y 1580. Nothing that matters below y 1640. The object must not hide the headline.
- Queue: branch `render-queue`, `video/nail-the-pause/post-NNN.mp4`, `post-NNN-ig.mp4`, `meta/nail-the-pause/post-NNN.json`, `brand/nail-the-pause/`. Copy the form of post-010.json. Titles at most 60 characters, ending in #shorts.
- New art, colours, layout and joke in every post: YouTube does not monetise template-like uploads. No known characters, brands, teams or real people. No weapons, gambling, prizes, IQ claims or "impossible" claims.
