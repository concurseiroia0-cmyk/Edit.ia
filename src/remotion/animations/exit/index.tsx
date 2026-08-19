import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { ExitConfig } from "../../../engine/types/animations";
import { getEasingFn } from "../../../engine/utils/keyframes";

export const ExitAnimation: React.FC<{
  config: ExitConfig;
  totalDuration: number;
  children: React.ReactNode;
}> = ({ config, totalDuration, children }) => {
  if (config.preset === "none") return <>{children}</>;

  const frame = useCurrentFrame();
  const exitStart = totalDuration - config.durationFrames - config.delayFrames;
  const exitEnd = exitStart + config.durationFrames;
  const progress = Math.max(0, Math.min(1, (frame - exitStart) / Math.max(1, exitEnd - exitStart)));

  // Only apply during exit window
  if (frame < exitStart) return <>{children}</>;

  let style: React.CSSProperties = {};

  switch (config.preset) {
    case "fadeOut": {
      const opacity = interpolate(progress, [0, 1], [1, 0]);
      style = { opacity };
      break;
    }
    case "slideOutLeft": {
      const tx = interpolate(progress, [0, 1], [0, config.endX ?? -100]);
      const opacity = interpolate(progress, [0.7, 1], [1, 0], { extrapolateLeft: "clamp" });
      style = { transform: `translateX(${tx}%)`, opacity };
      break;
    }
    case "slideOutRight": {
      const tx = interpolate(progress, [0, 1], [0, config.endX ?? 100]);
      const opacity = interpolate(progress, [0.7, 1], [1, 0], { extrapolateLeft: "clamp" });
      style = { transform: `translateX(${tx}%)`, opacity };
      break;
    }
    case "slideOutTop": {
      const ty = interpolate(progress, [0, 1], [0, config.endY ?? -100]);
      const opacity = interpolate(progress, [0.7, 1], [1, 0], { extrapolateLeft: "clamp" });
      style = { transform: `translateY(${ty}%)`, opacity };
      break;
    }
    case "slideOutBottom": {
      const ty = interpolate(progress, [0, 1], [0, config.endY ?? 100]);
      const opacity = interpolate(progress, [0.7, 1], [1, 0], { extrapolateLeft: "clamp" });
      style = { transform: `translateY(${ty}%)`, opacity };
      break;
    }
    case "scaleOut": {
      const scale = interpolate(progress, [0, 1], [1, config.endScale ?? 0]);
      const opacity = interpolate(progress, [0.5, 1], [1, 0], { extrapolateLeft: "clamp" });
      style = { transform: `scale(${scale})`, opacity };
      break;
    }
    case "zoomOut": {
      const scale = interpolate(progress, [0, 1], [1, 2.5]);
      const opacity = interpolate(progress, [0.5, 1], [1, 0], { extrapolateLeft: "clamp" });
      style = { transform: `scale(${scale})`, opacity };
      break;
    }
    case "rotateOut": {
      const rotation = interpolate(progress, [0, 1], [0, config.endRotation ?? 180]);
      const scale = interpolate(progress, [0, 1], [1, 0.3]);
      const opacity = interpolate(progress, [0.5, 1], [1, 0], { extrapolateLeft: "clamp" });
      style = { transform: `rotate(${rotation}deg) scale(${scale})`, opacity };
      break;
    }
    case "blurOut": {
      const blur = interpolate(progress, [0, 1], [0, config.endBlur ?? 20]);
      const opacity = interpolate(progress, [0.5, 1], [1, 0], { extrapolateLeft: "clamp" });
      style = { filter: `blur(${blur}px)`, opacity };
      break;
    }
  }

  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};
