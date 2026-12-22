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
Since 22 Dec 2026 Claude's scheduled tasks publish them (YouTube Studio in the browser). Instagram and Facebook: Sagar picks the file in Meta Business Suite, no third-party apps.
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

Posts 4 to 30: see `PLAN.md` (series, topic, episode name).

## Topic bank (from Sagar's growth plan, 22 Dec 2026)
Kitchen first (about half), then home and technology, nature, simple physics. Each topic needs its own sources and scenes.
Take the next unused one unless search demand clearly favours another.

1. Doodh ubalkar bahar kyu aata hai? 2. Pyaaz kaatne par aansu kyu aate hain? 3. Matka paani thanda kaise karta hai?
4. Fridge thanda kaise karta hai? 5. Barf paani par kyu tairti hai? 6. Pankha hawa thandi nahi karta, phir thanda kyu lagta hai?
7. Paani ki boond gol kyu hoti hai? 8. Kaanch par bhaap kyu jamti hai? 9. Namak paani mein kahan gayab hota hai?
10. Chai mein doodh daalte hi rang kyu badalta hai? 11. Geele kapde kaise sookhte hain? 12. Sabun tel ko kaise hatata hai?
13. Popcorn kyu phoot-ta hai? 14. Induction chulha bina aag ke garam kaise? 15. AC kamra thanda kaise karta hai?
16. Phone garam kyu hota hai? 17. Battery charge hote waqt andar kya hota hai? 18. LED kaise jalti hai?
19. Chumbak lohe ko kyu kheenchta hai? 20. Baarish ki khushboo kahan se aati hai? 21. Baadal kaise bante hain?
22. Bijli kyu chamakti hai? 23. Indradhanush kaise banta hai? 24. Thermos garam kaise rakhta hai? 25. Sardi mein kohra kyu?

These are 2D cutaway animations: never call them "3D" in titles or descriptions.
