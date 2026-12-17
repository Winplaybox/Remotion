export type AspectRatio = "16:9" | "9:16";
export interface CinematicScene {
  image: string;
  caption: string;
  startFrame: number;
  durationFrames: number;
  camera: "push" | "pull" | "pan-left" | "pan-right";
}
export interface CinematicAudioProps {
  audioSrc: string;
  posterSrc: string;
  scenes: CinematicScene[];
  title: string;
  aspect: AspectRatio;
  showSpectrum: boolean;
  showCaptions: boolean;
  durationInFrames: number;
}
export const dimensionsForAspect = (aspect: AspectRatio) =>
  aspect === "16:9" ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 };
