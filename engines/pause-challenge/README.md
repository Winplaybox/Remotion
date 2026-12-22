# Nail The Pause (pause-challenge engine)
English 10 s looping mini-games for a US audience, 1080x1920, 30 fps. An object flies on a closed loop; the viewer pauses when it fits the dashed outline.
A live FIT % is drawn on every frame, so a paused frame shows the score; exactly ONE frame is 100% (`check()` fails the build otherwise).
YouTube @NailThePause (Google account epicbharat.official@gmail.com), Instagram @nailthepause, Facebook Page Nail The Pause (asset 1591026617418935, business 1588014861295813).

- `pc.py` engine, `scenes/<name>.py` one scene each: `D, X, Y, ROT, LEVEL, HEAD, SAY, ROOT, SEQ, TURNS, KEYS`, `shape` (outline), `obj` (moving thing, drawn at 0,0), `back` (static, drawn once), `live` (moving scenery; every period must divide D), optional `over`.
- KEYS = (second, dx, dy, degrees) relative to the target. `(t,0,0,360*TURNS)` is the perfect frame; t*30 must be a whole number. Degrees should reach first key + 360*TURNS at the end.
- `python3 pc.py <name> still` prints the 90%+ frames and draws a contact sheet. `./make.sh <name>` renders `$PC_WORK/out/<name>.mp4` and the small `-ig.mp4`.
- LEVEL by the number of 90%+ frames: EASY 5 or more, MEDIUM 3 with slow lead-in, HARD 3 or fewer with fast spin.
- Layout: level pill y 267, headline y 366 and 470 (second line at most 20 letters), object x 130-950 and y 580-1300, score y 1446, hint y 1580. Nothing that matters below y 1640.
- Queue: branch `render-queue`, `video/nail-the-pause/post-NNN.mp4`, `post-NNN-ig.mp4`, `meta/nail-the-pause/post-NNN.json`. `brand.py` draws logo and banner.
- New art, new motion path and a new joke in every post: YouTube does not monetise template-like uploads. No known characters, brands, teams or real people. No weapons, no gambling, no prizes, nothing claimed as impossible or as an IQ test.
