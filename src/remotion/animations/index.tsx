import React from "react";
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  AbsoluteFill,
  Sequence,
} from "remotion";
import { AnimationType } from "../../engine/types/project";

// ─── Fade In ─────────────────────────────────────────────────────────
export const FadeIn: React.FC<{
  children: React.ReactNode;
  durationInFrames?: number;
}> = ({ children, durationInFrames = 15 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

// ─── Fade Out ────────────────────────────────────────────────────────
export const FadeOut: React.FC<{
  children: React.ReactNode;
  durationInFrames?: number;
  totalDuration: number;
}> = ({ children, durationInFrames = 15, totalDuration }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [totalDuration - durationInFrames, totalDuration],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

// ─── Slide In ────────────────────────────────────────────────────────
export const SlideFromLeft: React.FC<{
  children: React.ReactNode;
  durationInFrames?: number;
}> = ({ children, durationInFrames = 20 }) => {
  const frame = useCurrentFrame();
  const translateX = interpolate(frame, [0, durationInFrames], [-100, 0], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ transform: `translateX(${translateX}%)`, opacity }}>
      {children}
    </AbsoluteFill>
  );
};

export const SlideFromRight: React.FC<{
  children: React.ReactNode;
  durationInFrames?: number;
}> = ({ children, durationInFrames = 20 }) => {
  const frame = useCurrentFrame();
  const translateX = interpolate(frame, [0, durationInFrames], [100, 0], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ transform: `translateX(${translateX}%)`, opacity }}>
      {children}
    </AbsoluteFill>
  );
};

export const SlideFromTop: React.FC<{
  children: React.ReactNode;
  durationInFrames?: number;
}> = ({ children, durationInFrames = 20 }) => {
  const frame = useCurrentFrame();
  const translateY = interpolate(frame, [0, durationInFrames], [-100, 0], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ transform: `translateY(${translateY}%)`, opacity }}>
      {children}
    </AbsoluteFill>
  );
};

export const SlideFromBottom: React.FC<{
  children: React.ReactNode;
  durationInFrames?: number;
}> = ({ children, durationInFrames = 20 }) => {
  const frame = useCurrentFrame();
  const translateY = interpolate(frame, [0, durationInFrames], [100, 0], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ transform: `translateY(${translateY}%)`, opacity }}>
      {children}
    </AbsoluteFill>
  );
};

// ─── Scale In ────────────────────────────────────────────────────────
export const ScaleIn: React.FC<{
  children: React.ReactNode;
  durationInFrames?: number;
}> = ({ children, durationInFrames = 20 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 100 },
    durationInFrames,
  });
  const opacity = interpolate(frame, [0, durationInFrames / 2], [0, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, opacity }}>
      {children}
    </AbsoluteFill>
  );
};

// ─── Scale Out ───────────────────────────────────────────────────────
export const ScaleOut: React.FC<{
  children: React.ReactNode;
  durationInFrames?: number;
  totalDuration: number;
}> = ({ children, durationInFrames = 20, totalDuration }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(
    frame,
    [totalDuration - durationInFrames, totalDuration],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const scale = interpolate(progress, [0, 1], [1, 0]);
  const opacity = interpolate(progress, [0, 0.5, 1], [1, 1, 0]);
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, opacity }}>
      {children}
    </AbsoluteFill>
  );
};

// ─── Zoom In ─────────────────────────────────────────────────────────
export const ZoomIn: React.FC<{
  children: React.ReactNode;
  durationInFrames?: number;
}> = ({ children, durationInFrames = 30 }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, durationInFrames], [1, 1.2], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})` }}>
      {children}
    </AbsoluteFill>
  );
};

// ─── Zoom Out ────────────────────────────────────────────────────────
export const ZoomOut: React.FC<{
  children: React.ReactNode;
  durationInFrames?: number;
}> = ({ children, durationInFrames = 30 }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, durationInFrames], [1.2, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})` }}>
      {children}
    </AbsoluteFill>
  );
};

// ─── Animation Wrapper ───────────────────────────────────────────────
// Applies animation in/out based on AnimationType
export const AnimationWrapper: React.FC<{
  animationIn: AnimationType;
  animationOut: AnimationType;
  animationDuration: number;
  totalDuration: number;
  children: React.ReactNode;
}> = ({
  animationIn,
  animationOut,
  animationDuration,
  totalDuration,
  children,
}) => {
  let content = children;

  // Apply "in" animation
  switch (animationIn) {
    case "fadeIn":
      content = (
        <FadeIn durationInFrames={animationDuration}>{content}</FadeIn>
      );
      break;
    case "slideFromLeft":
      content = (
        <SlideFromLeft durationInFrames={animationDuration}>
          {content}
        </SlideFromLeft>
      );
      break;
    case "slideFromRight":
      content = (
        <SlideFromRight durationInFrames={animationDuration}>
          {content}
        </SlideFromRight>
      );
      break;
    case "slideFromTop":
      content = (
        <SlideFromTop durationInFrames={animationDuration}>
          {content}
        </SlideFromTop>
      );
      break;
    case "slideFromBottom":
      content = (
        <SlideFromBottom durationInFrames={animationDuration}>
          {content}
        </SlideFromBottom>
      );
      break;
    case "scaleIn":
      content = (
        <ScaleIn durationInFrames={animationDuration}>{content}</ScaleIn>
      );
      break;
    case "zoomIn":
      content = (
        <ZoomIn durationInFrames={animationDuration}>{content}</ZoomIn>
      );
      break;
    default:
      break;
  }

  // Apply "out" animation
  switch (animationOut) {
    case "fadeOut":
      content = (
        <FadeOut
          durationInFrames={animationDuration}
          totalDuration={totalDuration}
        >
          {content}
        </FadeOut>
      );
      break;
    case "scaleOut":
      content = (
        <ScaleOut
          durationInFrames={animationDuration}
          totalDuration={totalDuration}
        >
          {content}
        </ScaleOut>
      );
      break;
    case "zoomOut":
      content = (
        <ZoomOut durationInFrames={animationDuration}>{content}</ZoomOut>
      );
      break;
    default:
      break;
  }

  return <>{content}</>;
};
