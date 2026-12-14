import React from "react";
import { Composition, Folder, Still } from "remotion";
import { BrandArt } from "./BrandArt";
import { MASTER_VIDEO } from "@core/contracts";
import { ORBIT_PUZZLE_DEMO, OrbitPuzzleSchema } from "../../../../engines/orbit-puzzle/src/model";
import { OrbitPuzzleComposition } from "../../../../engines/orbit-puzzle/src/OrbitPuzzleComposition";
import { TRAFFIC_PUZZLE_DEMO, validateBoard, validateSolution } from "../../../../engines/traffic-puzzle/src/model";
import { TrafficPuzzleComposition } from "../../../../engines/traffic-puzzle/src/TrafficPuzzleComposition";
import { SANATAN_EPISODE_DEMO, SanatanEpisodeSchema } from "../../../../engines/sanatan-story/src/model";
import { SanatanStoryComposition } from "../../../../engines/sanatan-story/src/SanatanStoryComposition";
import { ODD_ORBIT_DEMO, ODD_ORBIT_VARIANTS, OddOrbitSchema, oddOrbitDuration, type OddOrbit } from "../../../../engines/odd-orbit/src/model";
import { OddOrbitComposition } from "../../../../engines/odd-orbit/src/OddOrbitComposition";
import { championshipForEpisode, marathonForEpisode, marathonDuration, type Marathon } from "../../../../engines/puzzle-marathon/src/model";
import { MarathonComposition } from "../../../../engines/puzzle-marathon/src/MarathonComposition";
import { TRACK_VEHICLE_DEMO, TRACK_VEHICLE_VARIANTS, TrackVehicleSchema, trackVehicleDuration, type TrackVehicle } from "../../../../engines/track-vehicle/src/model";
import { TrackVehicleComposition } from "../../../../engines/track-vehicle/src/TrackVehicleComposition";
import { StoryDioramaSchema, storyDioramaDuration, type StoryDiorama } from "../../../../engines/story-diorama/src/model";
import { epicBharatSagaForDay } from "../../../../content/epicbharatsaga/vishnu-season";
import { withNarrationDurations } from "../../../../engines/story-diorama/src/metadata";
import { StoryDioramaComposition } from "../../../../engines/story-diorama/src/StoryDioramaComposition";
import { SagaLongComposition } from "../../../../engines/story-diorama/src/SagaLongComposition";
import { SagaLongSchema, SAGA_W, SAGA_H, sagaLongDuration, type SagaLong } from "../../../../engines/story-diorama/src/saga-long-model";
import { seasonLongForPost } from "../../../../content/epicbharatsaga/season-long";

const SAGA_LONG_DEMO: SagaLong = seasonLongForPost(1);
import { TemplateSchema, templateDuration, templateForDay, type Template } from "../../../../engines/_template/src/model";
import { TemplateComposition } from "../../../../engines/_template/src/TemplateComposition";
import { NARRATOR_DEMO, NARRATOR_IDS, NarratorThumbSchema, NarratorVideoSchema, narratorVideoDuration, sizeOf, thumbSizeOf, type NarratorThumb, type NarratorVideo } from "../../../../engines/narrator-video/src/model";
import { NarratorThumbnail } from "../../../../engines/narrator-video/src/NarratorThumbnail";
import { NarratorVideoComposition } from "../../../../engines/narrator-video/src/NarratorVideoComposition";
import { TOON_DEMO, TOON_STYLE_IDS, ToonVideoSchema, toonVideoDuration, type ToonVideo } from "../../../../engines/toon-video/src/model";
import { ToonVideoComposition } from "../../../../engines/toon-video/src/ToonVideoComposition";
import { HighlightReelSchema, REEL_INTRO, REEL_OUTRO, SHORT_CLIP_DEMO, ShortClipSchema, ShortThumbSchema, reelDuration, shortClipDuration, type HighlightReel, type ShortClip } from "../../../../engines/short-clip/src/model";
import { HighlightReelComposition, ShortClipComposition, ShortThumbnail } from "../../../../engines/short-clip/src/ShortClipComposition";
import { LiarLineupSchema, liarLineupDuration, liarLineupForDay, type LiarLineup } from "../../../../engines/liar-lineup/src/model";
import { LiarLineupComposition } from "../../../../engines/liar-lineup/src/LiarLineupComposition";
import { withSpokenDurations } from "../../../../engines/liar-lineup/src/metadata";
import { ActionSheet, CharacterSheet } from "@visuals/rig/CharacterSheet";
import { StyleShowcase } from "@visuals/styles";
import { SPRITE, SpriteFrame } from "@visuals/rig/SpriteFrame";
import { JasoosBanner, JasoosLogo } from "../../../../engines/liar-lineup/src/BrandArt";
import { ChannelArt, type ChannelArtProps } from "@visuals/ChannelArt";
import { CodeLockSchema, codeLockDuration, codeLockForDay, type CodeLock } from "../../../../engines/code-lock/src/model";
// Remotion 4 expects a ZodObject for its `schema` prop. CodeLockSchema adds
// cross-field validation with superRefine(), which wraps the object in ZodEffects.
// Keep the refined schema for generation/QA and expose its underlying object here.
const CodeLockRemotionSchema = CodeLockSchema._def.schema;
import { CodeLockComposition } from "../../../../engines/code-lock/src/CodeLockComposition";
import { MindNestEpisodeV2, mindNestEpisode, mindNestEpisodeMetadata, episodeDuration, type MindNestEpisodeProps } from "../../../../engines/story-visual-v2/src";
import { UnpaperShortSchema, unpaperShortDuration, unpaperShortForDay, type UnpaperShort } from "../../../../engines/unpaper-short/src/model";
import { UnpaperShortComposition } from "../../../../engines/unpaper-short/src/UnpaperShortComposition";
import { dailyPreviews } from "../../../../engines/unpaper-short/src/daily";
import { BreakingDeskSchema, breakingDeskDuration, breakingDeskForDay, type BreakingDesk } from "../../../../engines/breaking-desk/src/model";
import { BreakingDeskComposition } from "../../../../engines/breaking-desk/src/BreakingDeskComposition";
import { VersusSplitSchema, versusSplitDuration, versusSplitForDay, type VersusSplit } from "../../../../engines/versus-split/src/model";
import { VersusSplitComposition } from "../../../../engines/versus-split/src/VersusSplitComposition";
import { AiToolShortSchema, aiToolShortDuration, aiToolShortForDay, type AiToolShort } from "../../../../engines/ai-tool-short/src/model";
import { AiToolShortComposition } from "../../../../engines/ai-tool-short/src/AiToolShortComposition";
// @engine-builder:imports

const orbitPuzzle = OrbitPuzzleSchema.parse(ORBIT_PUZZLE_DEMO);
const trafficErrors = [...validateBoard(TRAFFIC_PUZZLE_DEMO), ...validateSolution(TRAFFIC_PUZZLE_DEMO)];
if (trafficErrors.length) throw new Error("Traffic puzzle demo is invalid: " + trafficErrors.join("; "));
const sanatanEpisode = SanatanEpisodeSchema.parse(SANATAN_EPISODE_DEMO);

const STORY_DEMO = epicBharatSagaForDay(1);
const video = { fps: MASTER_VIDEO.fps, width: MASTER_VIDEO.width, height: MASTER_VIDEO.height };

const TEMPLATE_DEMO = templateForDay(1);
const MINDNEST_V2_DEMO = mindNestEpisode("hi", 1, "storybook-classic");
const CODE_LOCK_DEMO = codeLockForDay(1);

export const Root: React.FC = () => (
  <>
    <Folder name="DimaagLock">
      <Composition id="CodeLock" component={CodeLockComposition} schema={CodeLockRemotionSchema} {...video} durationInFrames={codeLockDuration(CODE_LOCK_DEMO)} defaultProps={CODE_LOCK_DEMO}
        calculateMetadata={({ props }: { props: CodeLock }) => ({ durationInFrames: codeLockDuration(props) })} />
    </Folder>
        <Folder name="LiarLineup">
      <Composition id="LiarLineup" component={LiarLineupComposition} schema={LiarLineupSchema} {...video} durationInFrames={liarLineupDuration(liarLineupForDay(1))} defaultProps={liarLineupForDay(1)}
        calculateMetadata={async ({ props }: { props: LiarLineup }) => {
          const timed = await withSpokenDurations(props);
          return { durationInFrames: liarLineupDuration(timed), props: timed };
        }} />
    </Folder>
    <Folder name="Styles">
      <Still id="StyleShowcase" component={StyleShowcase} {...video} defaultProps={{ styleId: "comic-art" }} />
    </Folder>
    <Folder name="Rig">
      <Still id="CharacterSheet" component={CharacterSheet} {...video} defaultProps={{ category: "detective" as const, action: "idle" as const }} />
      <Still id="ActionSheet" component={ActionSheet} {...video} defaultProps={{ id: "jasoos" as const }} />
      <Still id="SpriteFrame" component={SpriteFrame} width={SPRITE.width} height={SPRITE.height} defaultProps={{ id: "jasoos" as const, action: "idle" as const, frame: 0 }} />
      <Still id="JasoosLogo" component={JasoosLogo} width={800} height={800} />
      <Still id="JasoosBanner" component={JasoosBanner} width={2560} height={1440} />
      <Still id="ChannelBanner" component={ChannelArt as unknown as React.FC<Record<string, unknown>>} width={2560} height={1440} defaultProps={{ kind: "banner", title: "CHAKRA PUZZLE", tagline: "Kitna tez hai tumhara dimaag?", handle: "@ChakraPuzzle", schedule: "Roz 3 puzzles", colors: { bg1: "#120B33", bg2: "#3B1C7A", accent: "#FFD23F", text: "#FFFFFF" }, icon: "chakra" } satisfies ChannelArtProps as unknown as Record<string, unknown>} />
      <Still id="ChannelLogo" component={ChannelArt as unknown as React.FC<Record<string, unknown>>} width={800} height={800} defaultProps={{ ...{ kind: "banner", title: "CHAKRA PUZZLE", tagline: "Kitna tez hai tumhara dimaag?", handle: "@ChakraPuzzle", schedule: "Roz 3 puzzles", colors: { bg1: "#120B33", bg2: "#3B1C7A", accent: "#FFD23F", text: "#FFFFFF" }, icon: "chakra" } satisfies ChannelArtProps, kind: "logo" } as unknown as Record<string, unknown>} />
      <Still id="ChannelWatermark" component={ChannelArt as unknown as React.FC<Record<string, unknown>>} width={300} height={300} defaultProps={{ ...{ kind: "banner", title: "CHAKRA PUZZLE", tagline: "Kitna tez hai tumhara dimaag?", handle: "@ChakraPuzzle", schedule: "Roz 3 puzzles", colors: { bg1: "#120B33", bg2: "#3B1C7A", accent: "#FFD23F", text: "#FFFFFF" }, icon: "chakra" } satisfies ChannelArtProps, kind: "watermark" } as unknown as Record<string, unknown>} />
      <Composition id="CharacterSheetMotion" component={CharacterSheet} {...video} durationInFrames={150} defaultProps={{ category: "detective" as const, action: "talk" as const }} />
    </Folder>
    <Folder name="UnpaperShort">
      <Composition id="UnpaperShort" component={UnpaperShortComposition} schema={UnpaperShortSchema} {...video} durationInFrames={unpaperShortDuration(unpaperShortForDay(1))} defaultProps={unpaperShortForDay(1)}
        calculateMetadata={({ props }: { props: UnpaperShort }) => ({ durationInFrames: unpaperShortDuration(props) })} />
      {/* Daily autopilot episodes (content/unpaper/daily), previews only — publishing passes its own props. */}
      {dailyPreviews().map(({ key, props }) => (
        <Composition key={key} id={`UnpaperDaily-${key}`} component={UnpaperShortComposition} schema={UnpaperShortSchema} {...video}
          durationInFrames={unpaperShortDuration(props)} defaultProps={props}
          calculateMetadata={({ props: p }: { props: UnpaperShort }) => ({ durationInFrames: unpaperShortDuration(p) })} />
      ))}
    </Folder>
    <Folder name="BreakingDesk">
      <Composition id="BreakingDesk" component={BreakingDeskComposition} schema={BreakingDeskSchema} {...video} durationInFrames={breakingDeskDuration(breakingDeskForDay(1))} defaultProps={breakingDeskForDay(1)}
        calculateMetadata={({ props }: { props: BreakingDesk }) => ({ durationInFrames: breakingDeskDuration(props) })} />
      <Composition id="BreakingDesk-Marcus" component={BreakingDeskComposition} schema={BreakingDeskSchema} {...video} durationInFrames={breakingDeskDuration(breakingDeskForDay(2))} defaultProps={breakingDeskForDay(2)}
        calculateMetadata={({ props }: { props: BreakingDesk }) => ({ durationInFrames: breakingDeskDuration(props) })} />
      <Composition id="BreakingDesk-Hanuman" component={BreakingDeskComposition} schema={BreakingDeskSchema} {...video} durationInFrames={breakingDeskDuration(breakingDeskForDay(3))} defaultProps={breakingDeskForDay(3)}
        calculateMetadata={({ props }: { props: BreakingDesk }) => ({ durationInFrames: breakingDeskDuration(props) })} />
    </Folder>
    <Folder name="VersusSplit">
      <Composition id="VersusSplit" component={VersusSplitComposition} schema={VersusSplitSchema} {...video} durationInFrames={versusSplitDuration(versusSplitForDay(1))} defaultProps={versusSplitForDay(1)}
        calculateMetadata={({ props }: { props: VersusSplit }) => ({ durationInFrames: versusSplitDuration(props) })} />
      <Composition id="VersusSplit-GokuVsSaitama" component={VersusSplitComposition} schema={VersusSplitSchema} {...video} durationInFrames={versusSplitDuration(versusSplitForDay(2))} defaultProps={versusSplitForDay(2)}
        calculateMetadata={({ props }: { props: VersusSplit }) => ({ durationInFrames: versusSplitDuration(props) })} />
      <Composition id="VersusSplit-ReignsVsCena" component={VersusSplitComposition} schema={VersusSplitSchema} {...video} durationInFrames={versusSplitDuration(versusSplitForDay(3))} defaultProps={versusSplitForDay(3)}
        calculateMetadata={({ props }: { props: VersusSplit }) => ({ durationInFrames: versusSplitDuration(props) })} />
    </Folder>
    <Folder name="AiToolShort">
      <Composition id="AiToolShort" component={AiToolShortComposition} schema={AiToolShortSchema} {...video} durationInFrames={aiToolShortDuration(aiToolShortForDay(1))} defaultProps={aiToolShortForDay(1)}
        calculateMetadata={({ props }: { props: AiToolShort }) => ({ durationInFrames: aiToolShortDuration(props) })} />
    </Folder>
{/* @engine-builder:compositions */}
    <Folder name="NarratorVideo">
      <Composition id="NarratorVideo" component={NarratorVideoComposition} schema={NarratorVideoSchema} {...video} durationInFrames={narratorVideoDuration(NARRATOR_DEMO)} defaultProps={NARRATOR_DEMO}
        calculateMetadata={({ props }: { props: NarratorVideo }) => ({ durationInFrames: narratorVideoDuration(props), ...sizeOf(props.aspect) })} />
      <Still id="NarratorThumbnail" component={NarratorThumbnail} schema={NarratorThumbSchema} width={1280} height={720} defaultProps={{ narrator: "dadi", title: NARRATOR_DEMO.title, icon: "🪔", aspect: "16:9" } as NarratorThumb}
        calculateMetadata={({ props }: { props: NarratorThumb }) => thumbSizeOf(props.aspect)} />
      {NARRATOR_IDS.map((id) => (
        <Composition key={id} id={`NarratorVideo-${id}`} component={NarratorVideoComposition} schema={NarratorVideoSchema} {...video} durationInFrames={narratorVideoDuration(NARRATOR_DEMO)} defaultProps={{ ...NARRATOR_DEMO, narrator: id }} />
      ))}
    </Folder>
    <Folder name="ShortClip">
      <Composition id="ShortClip" component={ShortClipComposition} schema={ShortClipSchema} {...video} durationInFrames={shortClipDuration(SHORT_CLIP_DEMO)} defaultProps={SHORT_CLIP_DEMO}
        calculateMetadata={({ props }: { props: ShortClip }) => ({ durationInFrames: shortClipDuration(props) })} />
      <Composition id="HighlightReel" component={HighlightReelComposition} schema={HighlightReelSchema} {...video} durationInFrames={Math.round((REEL_INTRO + REEL_OUTRO + 6) * 30)} defaultProps={{ ...HighlightReelSchema.parse({ clips: [SHORT_CLIP_DEMO] }) }}
        calculateMetadata={({ props }: { props: HighlightReel }) => ({ durationInFrames: reelDuration(props) })} />
      <Still id="ShortThumbnail" component={ShortThumbnail} {...video} schema={ShortThumbSchema} defaultProps={ShortThumbSchema.parse({ src: SHORT_CLIP_DEMO.src, title: "YE SACH HAI?", badge: "#1" })} />
    </Folder>
    <Folder name="ToonVideo">
      <Composition id="ToonVideo" component={ToonVideoComposition} schema={ToonVideoSchema} {...video} durationInFrames={toonVideoDuration(TOON_DEMO)} defaultProps={TOON_DEMO}
        calculateMetadata={({ props }: { props: ToonVideo }) => ({ durationInFrames: toonVideoDuration(props) })} />
      {TOON_STYLE_IDS.map((id) => (
        <Composition key={id} id={`ToonVideo-${id}`} component={ToonVideoComposition} schema={ToonVideoSchema} {...video} durationInFrames={toonVideoDuration(TOON_DEMO)} defaultProps={{ ...TOON_DEMO, style: id }} />
      ))}
    </Folder>
    <Folder name="Templates">
      <Composition id="EngineTemplate" component={TemplateComposition} schema={TemplateSchema} {...video} durationInFrames={templateDuration(TEMPLATE_DEMO)} defaultProps={TEMPLATE_DEMO}
        calculateMetadata={({ props }: { props: Template }) => ({ durationInFrames: templateDuration(props) })} />
    </Folder>
    <Folder name="ChakraPuzzle">
      <Composition id="ChakraPuzzle" component={OddOrbitComposition} schema={OddOrbitSchema} {...video} durationInFrames={oddOrbitDuration(ODD_ORBIT_DEMO)} defaultProps={ODD_ORBIT_DEMO}
        calculateMetadata={({ props }: { props: OddOrbit }) => ({ durationInFrames: oddOrbitDuration(props) })} />
      {Object.entries(ODD_ORBIT_VARIANTS).map(([name, patch]) => {
        const props = { ...ODD_ORBIT_DEMO, ...patch };
        return <Composition key={name} id={`ChakraPuzzle-${name}`} component={OddOrbitComposition} schema={OddOrbitSchema} {...video} durationInFrames={oddOrbitDuration(props)} defaultProps={props} />;
      })}
    </Folder>
    <Folder name="LongForm">
      <Composition id="ChakraMarathon" component={MarathonComposition as unknown as React.FC<Record<string, unknown>>} fps={30} width={1920} height={1080}
        durationInFrames={marathonDuration(marathonForEpisode(1))} defaultProps={marathonForEpisode(1) as unknown as Record<string, unknown>}
        calculateMetadata={({ props }) => ({ durationInFrames: marathonDuration(props as unknown as Marathon) })} />
      <Composition id="KpcChampionship" component={MarathonComposition as unknown as React.FC<Record<string, unknown>>} fps={30} width={1920} height={1080}
        durationInFrames={marathonDuration(championshipForEpisode(1))} defaultProps={championshipForEpisode(1) as unknown as Record<string, unknown>}
        calculateMetadata={({ props }) => ({ durationInFrames: marathonDuration(props as unknown as Marathon) })} />
    </Folder>
    <Folder name="KaaliPeeliChase">
      <Composition id="KaaliPeeliChase" component={TrackVehicleComposition} schema={TrackVehicleSchema} {...video} durationInFrames={trackVehicleDuration(TRACK_VEHICLE_DEMO)} defaultProps={TRACK_VEHICLE_DEMO}
        calculateMetadata={({ props }: { props: TrackVehicle }) => ({ durationInFrames: trackVehicleDuration(props) })} />
      {Object.entries(TRACK_VEHICLE_VARIANTS).map(([name, patch]) => {
        const props = { ...TRACK_VEHICLE_DEMO, ...patch };
        return <Composition key={name} id={`KaaliPeeliChase-${name}`} component={TrackVehicleComposition} schema={TrackVehicleSchema} {...video} durationInFrames={trackVehicleDuration(props)} defaultProps={props} />;
      })}
    </Folder>
    <Folder name="MindNest">
      {/* MindNest Tales on StoryVisualEngine V2: full episode (hook -> 4 pages -> moral -> goodbye), pages fit to the voice. */}
      <Composition id="MindNestEpisodeV2" component={MindNestEpisodeV2 as unknown as React.FC<Record<string, unknown>>} {...video}
        durationInFrames={episodeDuration(MINDNEST_V2_DEMO)} defaultProps={MINDNEST_V2_DEMO as unknown as Record<string, unknown>}
        calculateMetadata={async ({ props }) => mindNestEpisodeMetadata({ props: props as unknown as MindNestEpisodeProps }) as unknown as Promise<{ durationInFrames: number; props: Record<string, unknown> }>} />
    </Folder>
    <Folder name="EpicBharatSaga">
      <Composition id="EpicBharatSaga" component={StoryDioramaComposition} schema={StoryDioramaSchema} {...video} durationInFrames={storyDioramaDuration(STORY_DEMO)} defaultProps={STORY_DEMO}
        calculateMetadata={async ({ props }: { props: StoryDiorama }) => {
          const timed = await withNarrationDurations(props);
          return { durationInFrames: storyDioramaDuration(timed), props: timed };
        }} />
      <Composition id="EpicBharatSagaLong" component={SagaLongComposition} schema={SagaLongSchema} fps={30} width={SAGA_W} height={SAGA_H}
        durationInFrames={sagaLongDuration(SAGA_LONG_DEMO)} defaultProps={SAGA_LONG_DEMO}
        calculateMetadata={async ({ props }: { props: SagaLong }) => {
          const timed = { ...props, scenes: (await withNarrationDurations(props)).scenes };
          return { durationInFrames: sagaLongDuration(timed), props: timed };
        }} />
    </Folder>
    <Folder name="BrandArt">
      <Still id="ChakraPuzzle-Avatar" component={BrandArt} width={800} height={800} defaultProps={{ channel: "chakra" as const, kind: "avatar" as const }} />
      <Still id="ChakraPuzzle-Banner" component={BrandArt} width={2560} height={1440} defaultProps={{ channel: "chakra" as const, kind: "banner" as const }} />
      <Still id="KaaliPeeliChase-Avatar" component={BrandArt} width={800} height={800} defaultProps={{ channel: "kpc" as const, kind: "avatar" as const }} />
      <Still id="KaaliPeeliChase-Banner" component={BrandArt} width={2560} height={1440} defaultProps={{ channel: "kpc" as const, kind: "banner" as const }} />
      <Still id="EpicBharatSaga-Avatar" component={BrandArt} width={800} height={800} defaultProps={{ channel: "ebs" as const, kind: "avatar" as const }} />
      <Still id="EpicBharatSaga-Banner" component={BrandArt} width={2560} height={1440} defaultProps={{ channel: "ebs" as const, kind: "banner" as const }} />
    </Folder>
    <Folder name="Legacy">
      <Composition id="OrbitPuzzle" component={OrbitPuzzleComposition} durationInFrames={900} {...video} defaultProps={orbitPuzzle} />
      <Composition id="TrafficPuzzle" component={TrafficPuzzleComposition} durationInFrames={1050} {...video} defaultProps={TRAFFIC_PUZZLE_DEMO} />
      <Composition id="SanatanStory" component={SanatanStoryComposition} durationInFrames={sanatanEpisode.scenes.reduce((sum, scene) => sum + scene.durationFrames, 0)} {...video} defaultProps={sanatanEpisode} />
    </Folder>
  </>
);
