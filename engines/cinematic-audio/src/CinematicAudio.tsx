import React from "react";
import { Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { CinematicAudioProps, CinematicScene } from "./model";
import { AudioSpectrum } from "./AudioSpectrum";

const Scene: React.FC<{ scene: CinematicScene; vertical: boolean }> = ({ scene, vertical }) => {
  const frame = useCurrentFrame();
  const local = frame;
  const progress = Math.min(1, Math.max(0, local / Math.max(1, scene.durationFrames)));
  const scale = interpolate(progress, [0, 1], scene.camera === "pull" ? [1.12, 1.02] : [1.02, 1.13]);
  const x = scene.camera === "pan-left" ? interpolate(progress, [0, 1], [2, -2]) :
    scene.camera === "pan-right" ? interpolate(progress, [0, 1], [-2, 2]) : 0;
  const fade = Math.min(1, frame / 14, (scene.durationFrames - frame) / 14);
  return <div style={{ position: "absolute", inset: 0, opacity: Math.max(0, fade), overflow: "hidden" }}>
    <Img src={staticFile(scene.image)} style={{
      width: "100%", height: "100%", objectFit: "cover",
      transform: `scale(${scale}) translateX(${x}%)`,
      filter: "saturate(1.04) contrast(1.04)",
    }} />
    <div style={{ position: "absolute", inset: 0, background: vertical
      ? "linear-gradient(180deg, rgba(4,8,20,.04) 15%, rgba(4,8,20,.12) 48%, rgba(4,8,20,.78) 100%)"
      : "linear-gradient(90deg, rgba(4,8,20,.42), transparent 62%), linear-gradient(0deg, rgba(4,8,20,.65), transparent 55%)" }} />
    {scene.caption ? <div style={{
      position: "absolute", left: vertical ? "9%" : "8%", right: vertical ? "9%" : "12%",
      bottom: vertical ? "29%" : "24%", color: "white", fontFamily: "Arial, sans-serif",
      fontSize: vertical ? 46 : 54, fontWeight: 800, lineHeight: 1.12,
      textShadow: "0 3px 18px rgba(0,0,0,.7)", letterSpacing: -1,
    }}>{scene.caption}</div> : null}
  </div>;
};

export const CinematicAudio: React.FC<CinematicAudioProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const vertical = height > width;
  const posterOpacity = props.scenes.length ? 0 : 1;
  return <div style={{ width, height, backgroundColor: "#050711", overflow: "hidden" }}>
    <Img src={staticFile(props.posterSrc)} style={{
      position: "absolute", width: "100%", height: "100%", objectFit: "cover",
      opacity: posterOpacity, transform: `scale(${1.02 + (frame / Math.max(1, props.durationInFrames)) * 0.08})`,
    }} />
    {props.scenes.map((scene, index) => <Sequence key={index} from={scene.startFrame} durationInFrames={scene.durationFrames}>
      <Scene scene={scene} vertical={vertical} />
    </Sequence>)}
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,.12), transparent 22%, transparent 76%, rgba(0,0,0,.22))", pointerEvents: "none" }} />
    {props.showSpectrum ? <AudioSpectrum src={props.audioSrc} vertical={vertical} /> : null}
    <Audio src={staticFile(props.audioSrc)} />
  </div>;
};
