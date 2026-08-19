import React from "react";
import { AbsoluteFill, Img } from "remotion";
import { ImageElement } from "../../engine/types/project";
import { V2AnimationLayer } from "../animations/V2AnimationLayer";
import { AnimationWrapper } from "../animations";

export const ImageComp: React.FC<{
  element: ImageElement;
  compositionWidth: number;
  compositionHeight: number;
}> = ({ element, compositionWidth, compositionHeight }) => {
  if (!element.src) return null;

  const hasV2Animation =
    element.animation &&
    (element.animation.entrance.preset !== "none" ||
      element.animation.exit.preset !== "none" ||
      element.animation.motion.preset !== "none" ||
      element.animation.camera.preset !== "none");

  const content = (
    <AbsoluteFill>
      <Img
        src={element.src}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
        }}
      />
    </AbsoluteFill>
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
        left: element.x,
        top: element.y,
        width: compositionWidth,
        height: compositionHeight,
        transform: `scale(${element.scaleX}, ${element.scaleY}) rotate(${element.rotation}deg)`,
        opacity: element.opacity,
      }}
    >
      {animatedContent}
    </AbsoluteFill>
  );
};
