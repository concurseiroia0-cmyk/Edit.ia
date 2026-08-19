import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  Audio,
} from "remotion";
import {
  Project,
  TimelineElement,
  VideoElement,
  ImageElement,
  TextElement,
  AudioElement,
  ShapeElement,
} from "../../engine/types/project";
import { VideoComp } from "../components/VideoComp";
import { ImageComp } from "../components/ImageComp";
import { TextComp } from "../components/TextComp";
import { ShapeComp } from "../components/ShapeComp";

// ─── Element Renderer ────────────────────────────────────────────────
const ElementRenderer: React.FC<{
  element: TimelineElement;
  compositionWidth: number;
  compositionHeight: number;
}> = ({ element, compositionWidth, compositionHeight }) => {
  switch (element.type) {
    case "video":
      return (
        <VideoComp
          element={element as VideoElement}
          compositionWidth={compositionWidth}
          compositionHeight={compositionHeight}
        />
      );
    case "image":
      return (
        <ImageComp
          element={element as ImageElement}
          compositionWidth={compositionWidth}
          compositionHeight={compositionHeight}
        />
      );
    case "text":
      return (
        <TextComp
          element={element as TextElement}
          compositionWidth={compositionWidth}
          compositionHeight={compositionHeight}
        />
      );
    case "shape":
      return (
        <ShapeComp
          element={element as ShapeElement}
          compositionWidth={compositionWidth}
          compositionHeight={compositionHeight}
        />
      );
    case "audio":
      return null;
    default:
      return null;
  }
};

// ─── Audio Layer ─────────────────────────────────────────────────────
const AudioLayer: React.FC<{
  elements: AudioElement[];
}> = ({ elements }) => {
  return (
    <>
      {elements.map((el) => {
        if (!el.src) return null;
        return (
          <Sequence key={el.id} from={el.startFrame} durationInFrames={el.durationInFrames}>
            <Audio src={el.src} volume={el.muted ? 0 : el.volume} />
          </Sequence>
        );
      })}
    </>
  );
};

// ─── Main Composition ────────────────────────────────────────────────
export const ProjectComposition: React.FC<{
  project: Project;
}> = ({ project }) => {
  const { width, height } = (() => {
    const [w, h] = project.format.split("x").map(Number);
    return { width: w, height: h };
  })();

  const visualElements = project.elements.filter(
    (el) => el.type !== "audio"
  );
  const audioElements = project.elements.filter(
    (el) => el.type === "audio"
  ) as AudioElement[];

  // Sort by layerIndex for proper rendering order
  const sortedVisual = [...visualElements].sort(
    (a, b) => a.layerIndex - b.layerIndex
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        width,
        height,
      }}
    >
      {/* Visual Elements */}
      {sortedVisual.map((element) => (
        <Sequence
          key={element.id}
          from={element.startFrame}
          durationInFrames={element.durationInFrames}
        >
          <ElementRenderer
            element={element}
            compositionWidth={width}
            compositionHeight={height}
          />
        </Sequence>
      ))}

      {/* Audio Elements */}
      <AudioLayer elements={audioElements} />
    </AbsoluteFill>
  );
};
