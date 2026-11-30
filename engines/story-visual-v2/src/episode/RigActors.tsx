import React from "react";
import { spring } from "remotion";
import type { StoryLayer } from "../../../story-diorama/src/model";
import { PROPS, PropDefs } from "../../../story-diorama/src/props";
import { MINDNEST_PALETTE } from "../../../../content/mindnest/fables";
import { FRAME } from "../types";

/**
 * Characters + story props of one V2 page, drawn by the story-diorama rig (the same code-drawn animals the legacy
 * MindNest render uses). The cast comes from content/mindnest/fables.ts, so an episode shows exactly the animals its
 * script is about: a rabbit episode draws a rabbit, never a copy of the cheetah art.
 *
 * Every motion is a function of the frame (deterministic). Feet stay where the fable defines them; the whole cast is
 * drawn RIG_SCALE times larger than in the legacy 5-scene render so it carries the 9:16 page like the painted art does.
 */
export const RIG_SCALE = 1.5;

function motion(layer: StoryLayer, frame: number, fps: number) {
  const lf = frame - layer.at * fps;
  if (lf < 0 && layer.enter !== "none") return null;
  const e = spring({ frame: lf, fps, config: { damping: 15, stiffness: 110 } });
  let tx = 0, ty = 0, sc = 1, rot = 0, op = 1;
  switch (layer.enter) {
    case "fade": op = e; break;
    case "rise": ty = (1 - e) * 360; op = Math.min(1, e * 2); break;
    case "drop": ty = (1 - e) * -480; op = Math.min(1, e * 2); break;
    case "pop": sc = e; break;
    case "slideLeft": tx = (1 - e) * 800; break;
    case "slideRight": tx = (1 - e) * -800; break;
    default: break;
  }
  const t = frame / fps;
  switch (layer.idle) {
    case "bob": ty += Math.sin(t * 2.2 + layer.x) * 10; break;
    case "sway": rot += Math.sin(t * 1.6 + layer.x) * 1.6; break;
    case "drift": tx += Math.sin(t * 0.35 + layer.y) * 30; break;
    case "pulse": sc *= 1 + Math.sin(t * 2.5) * 0.025; break;
    case "walk": tx += lf * 2.2; ty += -Math.abs(Math.sin(t * 7)) * 8; break;
    default: break;
  }
  return { lf, tx, ty, sc, rot, op };
}

export const RigActors: React.FC<{ layers: StoryLayer[]; frame: number; fps: number; filter?: string }> = ({ layers, frame, fps, filter }) => (
  <div style={{ position: "absolute", inset: 0, filter: filter ?? "none" }}>
    {layers.map((layer, i) => {
      if (layer.kind !== "prop") return null;
      const m = motion(layer, frame, fps);
      if (!m) return null;
      const Prop = PROPS[layer.prop];
      const flip = layer.flip ? -1 : 1;
      const k = layer.scale * RIG_SCALE;
      return (
        <div key={i} style={{ position: "absolute", inset: 0, opacity: m.op, transform: `translate(${m.tx}px, ${m.ty}px) rotate(${m.rot}deg) scale(${m.sc})`, transformOrigin: `${layer.x}px ${layer.y}px` }}>
          <svg width={FRAME.width} height={FRAME.height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <PropDefs />
            <g transform={`translate(${layer.x} ${layer.y}) scale(${k * flip} ${k})`}>
              <Prop lf={m.lf} fps={fps} data={layer.data} pal={MINDNEST_PALETTE} />
            </g>
          </svg>
        </div>
      );
    })}
  </div>
);
