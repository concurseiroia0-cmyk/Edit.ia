import React from "react";
import { AbsoluteFill } from "remotion";
import { TextElement } from "../../engine/types/project";
import { V2AnimationLayer } from "../animations/V2AnimationLayer";
import { TextAnimation } from "../animations/text";
import { AnimationWrapper } from "../animations";

export const TextComp: React.FC<{
  element: TextElement;
  compositionWidth: number;
  compositionHeight: number;
}> = ({ element, compositionWidth, compositionHeight }) => {
  const hasV2Animation =
    element.animation &&
    (element.animation.entrance.preset !== "none" ||
      element.animation.exit.preset !== "none" ||
      element.animation.motion.preset !== "none" ||
      element.animation.camera.preset !== "none");

  const hasTextAnim =
    element.animation?.textAnim?.preset !== "none";

  const textStyle: React.CSSProperties = {
    fontSize: element.fontSize,
    fontWeight: element.fontWeight,
    fontFamily: element.fontFamily,
    color: element.color,
    textAlign: element.textAlign,
    backgroundColor: element.backgroundColor,
    padding: element.padding,
    borderRadius: element.borderRadius,
    whiteSpace: "pre-wrap",
    maxWidth: element.width,
    lineHeight: 1.2,
  };

  const alignStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent:
      element.textAlign === "center"
        ? "center"
        : element.textAlign === "right"
        ? "flex-end"
        : "flex-start",
    padding: `${element.padding}px`,
  };

  // Build the text content with optional text animation
  const innerContent = hasTextAnim ? (
    <AbsoluteFill style={alignStyle}>
      <TextAnimation
        config={element.animation.textAnim}
        text={element.content}
        highlights={element.highlights}
        style={textStyle}
      >
        {(rendered) => rendered}
      </TextAnimation>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={alignStyle}>
      <div style={textStyle}>{element.content}</div>
    </AbsoluteFill>
  );

  // Wrap with V2 animation layer or V1 fallback
  const animatedContent = hasV2Animation ? (
    <V2AnimationLayer animation={element.animation} totalDuration={element.durationInFrames}>
      {innerContent}
    </V2AnimationLayer>
  ) : (
    <AnimationWrapper
      animationIn={element.animationIn}
      animationOut={element.animationOut}
      animationDuration={element.animationDuration}
      totalDuration={element.durationInFrames}
    >
      {innerContent}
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
        pointerEvents: "none",
      }}
    >
      {animatedContent}
    </AbsoluteFill>
  );
};
