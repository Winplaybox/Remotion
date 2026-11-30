import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, useBundledFonts } from "@visuals/fonts";
import { VoiceCues } from "@visuals/VoiceCues";
import { SoundBed, duckFromCues, type Sfx } from "@visuals/Sound";
import { sceneStarts, type AiToolShort } from "./model";

/** Layout: 0-180 brand + #NNN · 200-560 tool name · 600-1500 card of the current scene · >1750 handle. Captions stay above 1700. */
export const AiToolShortComposition: React.FC<AiToolShort> = (p) => {
  useBundledFonts();
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const t = frame / fps;
  const st = sceneStarts(p);
  const idx = st.reduce((k, s, i) => (t >= s && p.seconds[i]! > 0 ? i : k), 0);
  const local = frame - Math.round(st[idx]! * fps);
  const pop = spring({ frame: local, fps, config: { damping: 13 } });
  const a = p.palette;
  const card = (children: React.ReactNode, border = a.accent) => (
    <div style={{ position: "absolute", left: 70, right: 70, top: 640, minHeight: 820, borderRadius: 48, background: a.card, border: `4px solid ${border}`, padding: "70px 60px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", opacity: pop, transform: `translateY(${(1 - pop) * 60}px)` }}>{children}</div>
  );
  const big = (s: string, size = 74, color = "#fff") => <div style={{ fontFamily: FONT.display, fontSize: size, lineHeight: 1.12, color }}>{s}</div>;
  const small = (s: string, color = a.accent) => <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 34, color, marginTop: 28 }}>{s}</div>;
  const sfx: Sfx[] = [
    ...st.filter((_, i) => p.seconds[i]! > 0).map((s): Sfx => ({ src: "sfx/pop.mp3", at: s, volume: 0.3 })),
    { src: "sfx/ding.mp3", at: st[4]!, volume: 0.3 }
  ];
  const progress = interpolate(t, [0, p.seconds.reduce((x, y) => x + y, 0)], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${a.bgTop}, ${a.bgBottom})` }}>
      <VoiceCues cues={p.voice} />
      {p.sound ? <SoundBed music="sfx/music_puzzle.mp3" musicVolume={0.1} duck={duckFromCues(p.voice)} sfx={sfx} /> : null}
      <div style={{ position: "absolute", top: 60, left: 60, right: 60, display: "flex", justifyContent: "space-between", fontFamily: FONT.ui, fontWeight: 800, fontSize: 30, color: "#fff" }}>
        <span>{p.brand}</span><span style={{ color: a.accent, fontFamily: FONT.display, fontSize: 48 }}>#{String(p.postNo).padStart(3, "0")}</span>
      </div>
      <div style={{ position: "absolute", top: 200, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 34, color: a.accent, letterSpacing: 4 }}>FREE AI TOOL</div>
        <div style={{ fontFamily: FONT.display, fontSize: Math.min(150, 1700 / p.name.length), color: "#fff", marginTop: 10 }}>{p.name.toUpperCase()}</div>
        <div style={{ fontFamily: FONT.mono, fontSize: 30, color: "#fff", opacity: 0.6, marginTop: 6 }}>{p.domain}</div>
      </div>
      {idx === 0 && card(<>{big(p.hook.roman.toUpperCase(), 70)}</>)}
      {idx >= 1 && idx <= 3 && card(<>{small(`STEP ${idx} / 3`)}<div style={{ height: 24 }} />{big(p.steps[idx - 1]!.roman, 66)}</>)}
      {idx === 4 && card(<>{small("FREE MEIN KITNA?")}<div style={{ height: 24 }} />{big(p.free.roman, 58)}{small("Limits badalti rehti hain — official page check karo", "#fff")}</>)}
      {idx === 5 && card(<>{small("DHYAN RAKHO ⚠️", "#FF8A5C")}<div style={{ height: 24 }} />{big(p.caution!.roman, 56)}</>, "#FF8A5C")}
      {idx === 6 && card(<>{big(p.ask.roman, 58)}{small(`FOLLOW ${p.handle}`)}</>)}
      <div style={{ position: "absolute", top: 1560, width: "100%", textAlign: "center", fontFamily: FONT.mono, fontSize: 26, color: "#fff", opacity: 0.65, padding: "0 50px" }}>{idx >= 4 ? p.sourceLabel : ""}</div>
      <div style={{ position: "absolute", top: 1780, width: "100%", textAlign: "center", fontFamily: FONT.mono, fontSize: 28, color: a.accent, opacity: 0.8 }}>{p.handle}</div>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 10, width: `${progress * 100}%`, background: a.accent }} />
    </AbsoluteFill>
  );
};
