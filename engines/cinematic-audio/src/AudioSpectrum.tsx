import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { staticFile } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";

export const AudioSpectrum: React.FC<{ src: string; vertical: boolean }> = ({ src, vertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const audioData = useAudioData(staticFile(src));
  if (!audioData) return null;
  const frequencies = visualizeAudio({
    audioData,
    fps,
    frame,
    numberOfSamples: vertical ? 32 : 64,
    smoothing: true,
  });
  return (
    <div style={{
      position: "absolute", left: vertical ? "9%" : "12%", right: vertical ? "9%" : "12%",
      bottom: vertical ? "17%" : "10%", height: vertical ? 120 : 150,
      display: "flex", alignItems: "center", justifyContent: "center", gap: vertical ? 4 : 5,
      pointerEvents: "none", opacity: 0.92,
      maskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
    }}>
      {frequencies.map((value, i) => {
        const envelope = interpolate(value, [0, 0.02, 0.35], [0.06, 0.14, 1], { extrapolateRight: "clamp" });
        const height = Math.max(5, envelope * (vertical ? 105 : 130));
        return <div key={i} style={{
          width: vertical ? 5 : 7, height, borderRadius: 20,
          background: "linear-gradient(180deg, #B7F7FF 0%, #48B9FF 42%, #8A5CFF 100%)",
          boxShadow: "0 0 12px rgba(72,185,255,.58), 0 0 26px rgba(138,92,255,.28)",
          transform: `scaleY(${0.72 + Math.min(0.28, value * 0.7)})`,
          transformOrigin: "center",
        }} />;
      })}
    </div>
  );
};
