import React from "react";
import { Composition, type CalculateMetadataFunction, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { CinematicAudio } from "../../../engines/cinematic-audio/src/CinematicAudio";
import { dimensionsForAspect, type CinematicAudioProps } from "../../../engines/cinematic-audio/src/model";

const calculateMetadata: CalculateMetadataFunction<CinematicAudioProps> = async ({ props }) => {
  const seconds = await getAudioDurationInSeconds(staticFile(props.audioSrc));
  const durationInFrames = Math.max(1, Math.ceil(seconds * 30));
  const framesPerScene = Math.ceil(durationInFrames / Math.max(1, props.scenes.length));
  const scenes = props.scenes.map((scene, index) => ({
    ...scene,
    startFrame: index * framesPerScene,
    durationFrames: Math.max(1, Math.min(framesPerScene, durationInFrames - index * framesPerScene)),
  }));
  return { durationInFrames, props: { ...props, scenes, durationInFrames }, ...dimensionsForAspect(props.aspect) };
};

export const Root: React.FC = () => <Composition
  id="CinematicAudio"
  component={CinematicAudio}
  width={1080}
  height={1920}
  fps={30}
  durationInFrames={300}
  defaultProps={{
    audioSrc: "audio-pipeline/demo/audio.mp3",
    posterSrc: "audio-pipeline/demo/poster.png",
    scenes: [],
    title: "Cinematic Audio",
    aspect: "9:16",
    showSpectrum: true,
    showCaptions: true,
    durationInFrames: 300,
  }}
  calculateMetadata={calculateMetadata}
/>;
