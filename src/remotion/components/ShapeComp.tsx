import React from "react";
import { AbsoluteFill } from "remotion";
import { ShapeElement } from "../../engine/types/project";
import { V2AnimationLayer } from "../animations/V2AnimationLayer";
import { AnimationWrapper } from "../animations";
import { ShapeRenderer } from "./shapes";

export const ShapeComp: React.FC<{
  element: ShapeElement;
  compositionWidth: number;
  compositionHeight: number;
}> = ({ element, compositionWidth, compositionHeight }) => {
  const hasV2Animation =
    element.animation &&
    (element.animation.entrance.preset !== "none" ||
      element.animation.exit.preset !== "none" ||
      element.animation.motion.preset !== "none" ||
      element.animation.camera.preset !== "none");

  const content = (
    <ShapeRenderer
      element={element}
      compositionWidth={compositionWidth}
      compositionHeight={compositionHeight}
    />
  );

  const animatedContent = hasV2Animation ? (
    <V2AnimationLayer animation={element.animation} totalDuration={element.durationInFrames}>
      {content}
    </V2AnimationLayer>
  ) : (
    <AnimationWrapper
      animationIn={element.animationIn}
      animationOut={element.animationOut}
      animationDuration={element.animationDuration}
      totalDuration={element.durationInFrames}
    >
      {content}
    </AnimationWrapper>
  );

  return (
    <AbsoluteFill
      style={{
        left: 0,
        top: 0,
        width: compositionWidth,
        height: compositionHeight,
        pointerEvents: "none",
      }}
    >
      {animatedContent}
    </AbsoluteFill>
  );
};
